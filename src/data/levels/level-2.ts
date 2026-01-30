import { Level } from "@/types/platform";
const placeholderThumbnail = '/placeholder.svg';

export const level2: Level = {
  id: 2,
  name: "The Measurable Promise",
  description:
    "Define program success in observable, measurable terms that pass the camera test and stranger test. State 3 outcomes with numbers and timelines that prove your program works—no feelings, no abstractions, just results a stranger could verify.",
  learningProgress: 0,
  executionProgress: 0,
  isUnlocked: true, // TEMP: Unlocked for testing - revert to false for production
  isCompleted: false,
  completionCriteria: [
    "3-5 clear outcome statements",
    "Each outcome is SMART (specific, measurable, achievable, relevant, time-bound)",
    "Outcomes connect directly to foundation statement",
    "Baseline data collection plan established",
  ],
  whatYoureBuilding:
    "You're crystallizing the vision that will drive every decision you make. This level helps you articulate your purpose clearly enough that others will want to support your mission.",
  whyThisMatters:
    'You personally commit to the movement by grounding your work in a clear, unshakeable "why," transforming your decision from a simple task to a mission-driven purpose before you begin building your program.',
  lessons: [
    {
      id: "2-1",
      title: "Understanding Outcomes",
      description:
        "Learn the critical distinction between outcomes, outputs, and activities. Master the SMART goals framework and understand the outcomes hierarchy from short-term to long-term.",
      thumbnailUrl: placeholderThumbnail,
      videos: [
        {
          id: "v2-1-1",
          url: "#coming-soon",
          title: "The Camera Test",
          duration: "4 min",
          description:
            "Understand the scope of the housing crisis, why most programs fail, and how you can build something that lasts.",
          transcript: `
           Transformation is not a program outcome. Feelings are not program outcomes.
            Your residents don't pay for inspiration—they pay for results they can see, measure, and prove.
            This level trains you to define success in observable actions, numbers, and timelines that a stranger could verify.
            If you can't measure it, you can't claim it worked.
            Here's the first test: The Camera Test.
            If someone filmed your resident on their last day in the program, what would the camera see them DOING?
            Not feeling. DOING.
            Watch these examples:
            ✗ "They feel confident about their future"
            Camera can't film feelings.
            ✓ "They pay rent on time for 6 consecutive months"
            Camera can verify this.
            ✗ "They understand how to budget"
            Understanding is invisible.
            ✓ "They track expenses in a spreadsheet weekly for 12 weeks"
            Camera can see this action.
            ✗ "They believe in themselves"
            Belief is internal.
            ✓ "They complete 40 hours of job training and secure employment"
            Camera can document completion.
            You see the difference?
            Outcomes must be observable. Actions a camera could capture.
            Here's your action:
            Write 2-3 observable actions a camera could capture of your resident on their last day in the program.
            What would the camera see them DOING after 12 months?
            Submit your answer in the app.
            Next lesson.
          `,
        },
      ],
      resources: [
        {
          id: "r2-1-1",
          title: "Camera Test Worksheet",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r2-1-2",
          title: " Observable vs. Invisible Outcomes Reference",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r2-1-3",
          title: "Action Verb List for Observable Outcomes",
          type: "pdf",
          url: "#coming-soon",
        },
      ],
      isCompleted: false,
      duration: "30 min",
      applyPrompt: "",
      applyInputType: "",
      buildAction: {
        title: "The Camera Test",
        instructions: `Write two to three observable actions a camera could capture of your resident on their last day in the program. What would the camera see them DOING after twelve months?
          `,
        submissionTypes: ["text"],
        placeholder: "Submit your 2-3 observable actions here...",
        required: true,
        acceptedFileTypes: [],
        minFiles: 0,
        maxFiles: 0,
      },
    },
    {
      id: "2-2",
      title: "Resident Success Indicators",
      description:
        "Identify and define clear success indicators that demonstrate resident transformation. Learn to distinguish measurable from unmeasurable indicators and integrate resident voice into your metrics.",
      thumbnailUrl: placeholderThumbnail,
      videos: [
        {
          id: "v2-2-1",
          url: "#coming-soon",
          title: "Add Numbers and Timelines",
          duration: "10 min",
          description:
            "Understand the scope of the housing crisis, why most programs fail, and how you can build something that lasts.",
          transcript: `
            Every outcome needs a number or a timeline.
            Otherwise, "success" is whatever you decide it means that day.
            Take your actions from Lesson 2.1 and add:
            How many times?
            For how long?
            By when?
            Watch how this works:
            Before: "They save money"
            After: "They save $2,000 in an emergency fund within 12 months"
            Before: "They attend meetings"
            After: "They attend weekly check-ins for 6 consecutive months"
            Before: "They get a job"
            After: "They secure employment within 90 days and maintain it for 6 months"
            You see what happened?
            The outcome went from vague to binary.
            Numbers make success measurable. It either happened or it didn't.
            Timelines create urgency and accountability.
            Here's your action:
            Take each outcome from Lesson 2.1 and add a number or timeline.
            Rewrite them so success is measurable and binary.
            Examples:
            Save $X by [date]
            Attend X sessions for X weeks
            Complete X hours of training within X months
            Maintain employment for X consecutive months
            Submit your revised outcomes in the app.
          `,
        },
      ],
      resources: [
        {
          id: "r2-2-1",
          title: "Success Indicator Identification Worksheet",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r2-2-2",
          title: "Numbers and Timelines Examples Reference",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r2-2-3",
          title: "Indicator Examples by Program Type",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r2-2-4",
          title: "Resident Voice Integration Guide",
          type: "pdf",
          url: "#coming-soon",
        },
      ],
      isCompleted: false,
      duration: "35 min",
      // applyPrompt:
      //   "List 3-5 success indicators for your program. Ensure each indicator is measurable and observable.",
      // applyInputType: "long_text",
      useJournalEntry: true,
      journalPrompts: {
        title: "Journal Prompts",
        introduction: "Go to your electronic journal and reflect:",
        prompts: [
          {
            question: "What number am I afraid to promise? And why?",
            context: `There's probably one outcome you're avoiding putting a number on.
              Maybe it's how much money residents will save.
              Maybe it's how long they'll maintain employment.
              Maybe it's how many will complete the program.
              "`,
            guidance: `Write about the fear of committing to a measurable result.",`,
          },
        ],
      },
      buildAction: {
        title: "Add Numbers and Timelines",
        instructions: `Take each outcome from Lesson 2.1 and add a number or timeline. Rewrite them so success is measurable and binary.
            Examples: Save X dollars by this date. Attend X sessions for X weeks. Complete X hours of training within X months. Maintain employment for X consecutive months.
          `,
        submissionTypes: ["text"],
        placeholder:
          "Submit your revised outcomes with numbers/timelines here...",
        required: true,
        acceptedFileTypes: [],
        minFiles: 0,
        maxFiles: 0,
      },
    },
    {
      id: "2-3",
      title: "Your Outcome Statements",
      description:
        "Build comprehensive outcome statements that connect to your foundation statement. Map your theory of change and establish baseline data collection plans.",
      thumbnailUrl: placeholderThumbnail,
      videos: [
        {
          id: "v2-3-1",
          url: "#coming-soon",
          title: "The Stranger Test",
          duration: "4 min",
          description:
            "Understand the scope of the housing crisis, why most programs fail, and how you can build something that lasts.",
          transcript: `
            Now here's the final test: The Stranger Test.
            Could someone who's never met your resident verify that these outcomes happened?
            Go through each outcome and ask:
            Could I prove this with documentation?
            Could someone unfamiliar with the resident confirm completion?
            Watch these examples:
            ✓ "Save $2,000 in emergency fund"
            Bank statement proves it. Stranger test: PASS.
            ✓ "Attend weekly meetings for 6 months"
            Attendance log proves it. Stranger test: PASS.
            ✓ "Complete 40 hours of training"
            Certificate or transcript proves it. Stranger test: PASS.
            ✗ "Feel more confident"
            No documentation possible. Stranger test: FAIL.
            ✗ "Understand budgeting"
            Can't be verified externally. Stranger test: FAIL.
            ✗ "Have a better mindset"
            Stranger can't confirm this. Stranger test: FAIL.
            If a stranger can't verify it, it's not measurable.
            Here's your action:
            Test each outcome from Lesson 2.2.
            Ask: Could a stranger verify this happened?
            If YES, keep it.
            If NO, rewrite until a stranger could verify completion.
            Submit your verified outcomes in the app.
            Almost done with Level 2.
          `,
        },
      ],
      resources: [
        {
          id: "r2-3-1",
          title: "Stranger Test Documentation Checklist",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r2-3-2",
          title: "Documentation Types and What They Prove",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r2-3-3",
          title: "Stranger Test Scenarios",
          type: "pdf",
          url: "#coming-soon",
        },
      ],
      isCompleted: false,
      duration: "40 min",
      // applyPrompt:
      //   "Write 3-5 outcome statements that are SMART, connect to your foundation statement, and include a baseline data plan.",
      // applyInputType: "long_text",
      buildAction: {
        title: "The Stranger Test",
        instructions: `Test each outcome from Lesson 2.2. Ask: Could a stranger verify this happened?
            If YES, keep it. If NO, rewrite until a stranger could verify completion.`,
        submissionTypes: ["text"],
        placeholder: "Submit your verified outcomes here...",
        required: true,
        acceptedFileTypes: [],
        minFiles: 0,
        maxFiles: 0,
      },
    },
    {
      id: "2-4",
      title: "Avoiding Outcome Traps",
      description:
        "Learn to recognize and avoid common outcome mistakes. Distinguish vanity metrics from meaningful outcomes and ensure your outcomes are mission-driven, not just funder-driven.",
      thumbnailUrl: placeholderThumbnail,
      videos: [
        {
          id: "v2-4-1",
          url: "#coming-soon",
          title: "Write Your Measurable Promise",
          duration: "5 min",
          description: "Combine all your work into a clear, three-outcome measurable promise that defines exactly what your program delivers.",
          transcript: `
            Now combine everything into one clear promise.
            This is what you're building toward. This is what you'll be held accountable for.
            Here's the structure:
            "After [timeframe], my residents will be able to:"
            [Measurable outcome with number/timeline]
            [Measurable outcome with number/timeline]
            [Measurable outcome with number/timeline]
            Watch this example:
            "After 12 months in my transitional housing program, my residents will be able to:
            Pay rent on time for 6 consecutive months
            Save $2,000 in an emergency fund
            Maintain stable employment for at least 6 months"
            Every outcome passes the camera test.
            Every outcome has numbers.
            Every outcome can be verified by a stranger.
            This is your measurable promise.
            Not what they'll feel. Not what they'll believe. What they'll DO.
            Here's your final action for Level 2:
            Write your measurable promise using the structure above.
            3 outcomes. All observable. All with numbers and timelines. All verifiable by strangers.
            Submit your measurable promise in the app.
            This is what your program delivers.
            Level 2 complete.
          `,
        },
      ],
      resources: [
        {
          id: "r2-4-1",
          title: "Measurable Promise Builder Worksheet",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r2-4-2",
          title: "Measurable Promise Examples by Program Type",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r2-4-3",
          title: "Measurable Promise Editing Checklist",
          type: "pdf",
          url: "#coming-soon",
        },
      ],
      isCompleted: false,
      duration: "25 min",
      applyPrompt:
        "Review your outcome statements from Lesson 2.2. Identify any potential traps or vanity metrics and revise as needed.",
      applyInputType: "long_text",
      useJournalEntry: true,
      journalPrompts: {
        title: "Journal Prompts",
        introduction: "Go to your electronic journal and reflect:",
        prompts: [
          {
            question:
              "What if my residents don't hit these outcomes? What does that mean about me and my program?",
            context: `You just made a measurable promise. That means you can fail.
              What happens if only 60% of residents save $2,000?
              What happens if some don't maintain employment for 6 months?
              What happens if the outcomes don't happen?
              `,
            guidance: `Write about the fear of being held accountable to numbers.
              And write about what you'll do if the outcomes aren't met.
              `,
          },
        ],
      },
    },
    {
      id: "2-5",
      title: "Level 2 Complete",
      description:
        "Reflect on your journey through Level 2 and confirm you're ready for Level 3. Your measurable promise is now set and you're ready to protect it with boundaries.",
      thumbnailUrl: placeholderThumbnail,
      videos: [
        // insert cute animation here
      ],
      objectives: [
        "Verify all Level 2 lessons are complete",
        "Confirm you can state your 3 measurable outcomes without hesitation",
        "Ensure each outcome passes the camera test, has numbers/timelines, and passes the stranger test",
        "Identify what fears you're carrying into Level 3",
      ],
      keyTakeaways: [
        "Your measurable promise is now clear and defensible",
        "You can articulate success in observable, verifiable terms",
        "You understand the accountability that comes with measurable outcomes",
        "Naming your fears about being measured is part of building confidence",
      ],
      resources: [
        {
          id: "r2-5-1",
          title: "Level 2 Completion Certificate",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r2-5-2",
          title: "Level 3 Preview Guide",
          type: "pdf",
          url: "#coming-soon",
        },
      ],
      isCompleted: false,
      duration: "20 min",
      completionChecklist: {
        heading: "Level 2 Completion Checklist",
        readyWhenLabel: "You are ready for Level 3 when:",
        readyWhen: `You can state your 3 measurable outcomes without hesitation, explain what documentation proves each one, and accept accountability for whether residents achieve them.`,
        items: [
          "Lesson 2.1: Written 2-3 observable actions that pass the camera test",
          "Lesson 2.2: Added numbers and timelines to all outcomes",
          "Lesson 2.3: Verified all outcomes pass the stranger test with documentation",
          "Lesson 2.4: Created complete measurable promise with 3 outcomes",
        ],
      },
      useJournalEntry: true,
      journalPrompts: {
        title: "Final Reflection",
        introduction:
          "Go to your electronic journal and reflect on completing Level 2:",
        prompts: [
          {
            question:
              "Now that I've defined measurable success, how does that change the pressure I feel about this program?",
            context: `You went from "I want to help people" (Level 1) to "Here are the 3 specific things people will achieve" (Level 2).
              That's a huge shift.
              How does it feel to know you'll be measured?
              Does it create more pressure or more clarity?
              Does it make the work feel more real or more daunting?
              `,
            guidance:
              "Write about the transition from story to accountability.",
          },
        ],
      },
    },
  ],
  executionTasks: [
    {
      id: "e2-1",
      title: "Submit Observable Actions (Camera Test)",
      description:
        "Write 2-3 observable actions a camera could capture of your resident on their last day in the program. What would the camera see them DOING after 12 months?",
      proofType: "text",
      linkedLessonId: "2-1",
      isCompleted: false,
      status: "not_started",
    },
    {
      id: "e2-2",
      title: "Submit Outcomes with Numbers and Timelines",
      description:
        "Take each outcome from Lesson 2.1 and add a number or timeline. Rewrite them so success is measurable and binary (e.g., Save $X by date, Attend X sessions for X weeks).",
      proofType: "text",
      linkedLessonId: "2-2",
      isCompleted: false,
      status: "not_started",
    },
    {
      id: "e2-3",
      title: "Submit Stranger-Verified Outcomes",
      description:
        "Test each outcome from Lesson 2.2 and verify that a stranger could confirm completion. If YES, keep it. If NO, rewrite until a stranger could verify completion.",
      proofType: "text",
      linkedLessonId: "2-3",
      isCompleted: false,
      status: "not_started",
    },
  ],
};
