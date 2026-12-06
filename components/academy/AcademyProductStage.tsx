import { AcademyWindow, AcademyLessonScreen, FloatCard, PhoneShell, ProgressCardBody, StageFrame } from "@/components/stage/StageParts";

/** Hephan Academy, as a product picture: the path, a lesson and today's progress. */
export default function AcademyProductStage() {
  return (
    <StageFrame
      label="Inside Hephan Academy: the learning path, a lesson question and today's progress"
      desktop={
        <>
          <AcademyWindow />
          <PhoneShell className="mk-float absolute right-[5%] top-[7%] w-[22%]">
            <AcademyLessonScreen />
          </PhoneShell>
          <FloatCard className="mk-float-slow absolute bottom-[7%] right-[24%] w-[23%]">
            <ProgressCardBody />
          </FloatCard>
        </>
      }
      mobile={
        <>
          <PhoneShell className="absolute left-[7%] top-[6%] w-[46%]">
            <AcademyLessonScreen />
          </PhoneShell>
          <FloatCard className="absolute bottom-[6%] right-[5%] w-[56%]">
            <ProgressCardBody />
          </FloatCard>
        </>
      }
    />
  );
}
