import connectDB from "@/lib/mongodb";
import { SITE_URL } from "@/lib/seo";
import Product, { type IProduct } from "@/models/Product";
import { PRODUCT_STATUS_IDS } from "@/lib/studio-constants";

/** What the registry starts with the first time the admin opens it. */
function defaultProducts(): Partial<IProduct>[] {
  return [
    {
      key: "website",
      name: "Hephan website",
      description: "Studio site, journal and contact form.",
      status: "live",
      url: SITE_URL,
      internal: true,
      ownership: "own",
      sortOrder: 10,
    },
    {
      key: "academy",
      name: "Hephan Academy",
      description: "Gamified coding courses, AI tutor and the creator marketplace.",
      status: "live",
      url: `${SITE_URL}/academy`,
      internal: true,
      ownership: "own",
      sortOrder: 20,
    },
    {
      key: "mindfuel",
      name: "MindFuel",
      description: "A personal growth network.",
      status: "live",
      url: "https://www.mind-fuel.app",
      internal: false,
      ownership: "own",
      sortOrder: 30,
    },
    {
      key: "chapread",
      name: "Chapread",
      description: "Stories, chapter by chapter.",
      status: "building",
      internal: false,
      ownership: "own",
      sortOrder: 40,
    },
  ];
}

/** Seeds the registry once, when it is empty. */
export async function ensureProducts() {
  await connectDB();
  if ((await Product.estimatedDocumentCount()) > 0) return;
  await Product.bulkWrite(
    defaultProducts().map((product) => ({
      updateOne: { filter: { key: product.key }, update: { $setOnInsert: product }, upsert: true },
    })),
  );
}

export function serializeProduct(product: IProduct) {
  return {
    id: product._id.toString(),
    key: product.key,
    name: product.name,
    description: product.description ?? "",
    status: product.status,
    url: product.url ?? "",
    healthUrl: product.healthUrl ?? "",
    internal: Boolean(product.internal),
    ownership: product.ownership ?? "own",
    sortOrder: product.sortOrder ?? 100,
    lastCheck: product.lastCheck
      ? {
          ok: product.lastCheck.ok,
          httpStatus: product.lastCheck.httpStatus ?? null,
          responseMs: product.lastCheck.responseMs ?? null,
          error: product.lastCheck.error ?? "",
          checkedAt: new Date(product.lastCheck.checkedAt).toISOString(),
        }
      : null,
  };
}

export type ProductView = ReturnType<typeof serializeProduct>;

export async function listProducts() {
  await ensureProducts();
  const products = await Product.find().sort({ sortOrder: 1, name: 1 }).lean();
  return products.map(serializeProduct);
}

const CHECK_TIMEOUT_MS = 8000;

/** Turns Node's generic "fetch failed" into the reason a person can act on. */
function describeFetchError(error: unknown) {
  if (!(error instanceof Error)) return "Request failed";
  if (error.name === "AbortError") return `No answer in ${CHECK_TIMEOUT_MS / 1000}s`;
  const code = (error.cause as { code?: string } | undefined)?.code ?? "";
  const reasons: Record<string, string> = {
    ENOTFOUND: "Domain doesn't resolve (DNS not set up?)",
    EAI_AGAIN: "DNS lookup failed, try again",
    ECONNREFUSED: "Server refused the connection",
    ECONNRESET: "Connection was reset",
    ETIMEDOUT: "Connection timed out",
    CERT_HAS_EXPIRED: "SSL certificate has expired",
    ERR_TLS_CERT_ALTNAME_INVALID: "SSL certificate doesn't cover this domain",
    UNABLE_TO_VERIFY_LEAF_SIGNATURE: "SSL certificate can't be verified",
    DEPTH_ZERO_SELF_SIGNED_CERT: "Self-signed SSL certificate",
  };
  return (reasons[code] ?? (code ? `${error.message} (${code})` : error.message)).slice(0, 180);
}

/** One HTTP check. Any 2xx or 3xx after redirects counts as up. */
export async function checkUrl(url: string) {
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      cache: "no-store",
      signal: controller.signal,
      headers: { "User-Agent": "HephanStatus/1.0 (+admin uptime check)" },
    });
    // Read a little of the body so the timing covers first bytes, then stop.
    await response.body?.cancel().catch(() => undefined);
    return {
      ok: response.status < 400,
      httpStatus: response.status,
      responseMs: Date.now() - started,
      checkedAt: new Date(),
    };
  } catch (error) {
    return { ok: false, responseMs: Date.now() - started, error: describeFetchError(error), checkedAt: new Date() };
  } finally {
    clearTimeout(timer);
  }
}

/** Checks every product with an address, in parallel, and stores the result. */
export async function runProductChecks() {
  await ensureProducts();
  const products = await Product.find().lean();
  const targets = products.filter((product) => product.healthUrl || product.url);
  const results = await Promise.all(
    targets.map(async (product) => ({ id: product._id, check: await checkUrl((product.healthUrl || product.url)!) })),
  );
  if (results.length) {
    await Product.bulkWrite(
      results.map(({ id, check }) => ({ updateOne: { filter: { _id: id }, update: { $set: { lastCheck: check } } } })),
    );
  }
  return results.length;
}

function cleanUrl(value: unknown) {
  if (typeof value !== "string" || !value.trim()) return "";
  const raw = value.trim();
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString().replace(/\/$/, "") : null;
  } catch {
    return null;
  }
}

/** Fields an admin may set on a product. Only keys present are returned. */
export function parseProductInput(body: Record<string, unknown>) {
  const fields: Record<string, unknown> = {};
  const errors: string[] = [];
  if ("name" in body) {
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
    if (!name) errors.push("A name is required.");
    else fields.name = name;
  }
  if ("description" in body) fields.description = typeof body.description === "string" ? body.description.trim().slice(0, 300) : "";
  if ("status" in body) {
    if ((PRODUCT_STATUS_IDS as string[]).includes(String(body.status))) fields.status = body.status;
    else errors.push("Choose a valid status.");
  }
  for (const key of ["url", "healthUrl"] as const) {
    if (key in body) {
      const url = cleanUrl(body[key]);
      if (url === null) errors.push(`The ${key === "url" ? "address" : "health-check address"} isn't a valid web address.`);
      else fields[key] = url;
    }
  }
  if ("ownership" in body) fields.ownership = body.ownership === "client" ? "client" : "own";
  if ("sortOrder" in body) {
    const order = Number(body.sortOrder);
    if (Number.isFinite(order)) fields.sortOrder = Math.round(order);
  }
  return { fields, errors };
}

export function productKeyFrom(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "product";
}
