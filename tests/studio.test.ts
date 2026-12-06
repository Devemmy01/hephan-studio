import assert from "node:assert/strict";
import { test } from "node:test";
import { kindFromTopic, parseInquiryMessage, toCents } from "@/lib/studio-constants";

test("parseInquiryMessage splits the contact form's topic and company lines", () => {
  const parsed = parseInquiryMessage("Topic: Web app\nCompany: Acme Ltd\n\nWe need a booking system.\nSecond line.");
  assert.equal(parsed.topic, "Web app");
  assert.equal(parsed.company, "Acme Ltd");
  assert.equal(parsed.body, "We need a booking system.\nSecond line.");
});

test("parseInquiryMessage leaves older free-text messages alone", () => {
  const parsed = parseInquiryMessage("Hello, can you build us a website?");
  assert.equal(parsed.topic, undefined);
  assert.equal(parsed.company, undefined);
  assert.equal(parsed.body, "Hello, can you build us a website?");
});

test("parseInquiryMessage works without a company line", () => {
  const parsed = parseInquiryMessage("Topic: Mobile app\n\nAn app for our gym.");
  assert.equal(parsed.topic, "Mobile app");
  assert.equal(parsed.company, undefined);
  assert.equal(parsed.body, "An app for our gym.");
});

test("kindFromTopic maps contact topics to project types", () => {
  assert.equal(kindFromTopic("Web app"), "webapp");
  assert.equal(kindFromTopic("Website"), "website");
  assert.equal(kindFromTopic("Mobile app"), "mobile");
  assert.equal(kindFromTopic("Partnership or investment"), "partnership");
  assert.equal(kindFromTopic("New product"), "product");
  assert.equal(kindFromTopic(undefined), "other");
});

test("toCents reads typed amounts and rejects junk", () => {
  assert.equal(toCents("1,500,000"), 150_000_000);
  assert.equal(toCents("99.99"), 9999);
  assert.equal(toCents(""), undefined);
  assert.equal(toCents("-5"), undefined);
  assert.equal(toCents("abc"), undefined);
});
