import { Level } from "@/types/platform";
const placeholderThumbnail = '/placeholder.svg';

export const level4: Level = {
  id: 4,
  name: "Weekly Action - Consistent Resident Touchpoints",
  description: "How do you stay connected to residents week by week?",
  learningProgress: 0,
  executionProgress: 0,
  isUnlocked: false,
  isCompleted: false,
  completionCriteria: [
    "Weekly check-in format designed",
    "Documentation system established",
    "5+ check-in questions prepared",
    "Resistance response plan complete",
  ],
  whatYoureBuilding:
    "You're designing a program model that serves residents effectively while attracting the funding needed to sustain operations. This is where mission meets business strategy.",
  whyThisMatters:
    "Programs that can't attract funding eventually close. Programs that sacrifice mission for funding lose their purpose. This level teaches you to design for both impact and sustainability.",
  lessons: [
    {
      id: "4-1",
      title: "The Power of Consistency",
      description: "Identify the one weekly action that, if stopped, would cause your program to fail within 30 days.",
      thumbnailUrl: placeholderThumbnail,
      videos: [
        {
          id: "v4-1-1",
          url: "#coming-soon",
          title: " Identify Your Weekly Non-Negotiable",
          duration: "4 min",
          description: "Learn how to identify the essential weekly action that keeps your program alive and protects your Level 2 outcomes.",
          transcript: `
            Programs don't collapse because of big failures. They collapse because leaders stop doing the ONE thing that kept everything running.
            This level trains you to identify that action—and protect it like your program depends on it. Because it does.
            Here's the question:
            "What weekly action, if I stopped doing it, would cause my program to fail within 30 days?"
            Not what's important. Not what you should do. What would actually cause failure if you skipped it for a month?
            Watch these examples:
            Example 1: Recovery Housing Program
            Weekly non-negotiable: "Conduct weekly house meeting every Monday at 7 PM"
            Why: Without weekly meetings, accountability breaks down, conflicts escalate, and residents disengage. Program culture dies in 30 days.
            Example 2: Employment-Focused Program
            Weekly non-negotiable: "Review every resident's job search progress every Friday"
            Why: Without weekly reviews, residents stop applying, momentum dies, and employment outcomes disappear.
            Example 3: Financial Reentry Program
            Weekly non-negotiable: "Collect and review weekly expense trackers every Thursday"
            Why: Without weekly tracking, residents stop budgeting, financial discipline collapses, and Level 2 outcomes become impossible.
            See the pattern?
            The weekly non-negotiable is NOT:
            Marketing your program
            Fundraising
            Networking
            Long-term planning
            Those are important. But they're not what keeps the lights on THIS WEEK.
            Your weekly non-negotiable is the action that: ✓ Directly serves your residents
            ✓ Protects your Level 2 measurable outcomes
            ✓ Happens every single week without exception
            ✓ Can't be delegated (yet)
            ✓ Takes 20 minutes or less
            Most leaders waste energy on 20 tasks that feel urgent. You're going to identify the ONE task that's actually essential.
            Here's your action:
            Answer this question:
            "If I could only do ONE thing every week to keep this program alive, what would it be?"
            Write it down. Make it specific. Include the day and time.
            Examples:
            "Conduct house meeting every Monday at 7 PM"
            "Review job search progress with all residents every Friday at 3 PM"
            "Collect and review budget trackers every Thursday at 4 PM"
            "Hold one-on-one check-ins with every resident every Wednesday"
            Submit your weekly non-negotiable in the app.
            Next.

          `,
        },
      ],
      useJournalEntry: true,
      journalPrompts: {
        title: "Journal Prompts",
        introduction: "Go to your electronic journal and reflect:",
        prompts: [
          {
            question:
              "What am I doing every week that FEELS important but doesn't actually keep the program alive?",
            context: `Make a list of all the tasks you do weekly.
              Then cross out everything that could stop for a month without the program collapsing.
              What's left?

              `,
            guidance: `Write about the difference between "busy" and "essential."
              `,
          },
        ],
      },
      resources: [
        {
          id: "r4-1-1",
          title: "Weekly Non-Negotiable Identification Worksheet",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r4-1-2",
          title: "Weekly Non-Negotiable Examples by Program Type",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r4-1-3",
          title: "Non-Negotiable vs. Important Work Comparison",
          type: "pdf",
          url: "#coming-soon",
        },
      ],
      isCompleted: false,
      duration: "30 min",
      applyPrompt: "",
      applyInputType: "",
      buildAction: {
        title: " Identify Your Weekly Non-Negotiable",
        instructions: `Answer: "If I could only do ONE thing every week to keep this program alive, what would it be?
          Make it specific. Include the day and time.
          Examples: "Conduct house meeting every Monday at 7 PM" or "Review job search progress every Friday at 3 PM
          `,
        submissionTypes: ["text"],
        placeholder:
          "Submit your weekly non-negotiable with day and time here...",
        required: true,
        acceptedFileTypes: [],
        minFiles: 0,
        maxFiles: 0,
      },
    },
    {
      id: "4-2",
      title: "Designing Your Weekly Check-In",
      description: "Structure your weekly non-negotiable to execute in 20 minutes or less, making it sustainable and non-skipable.",
      thumbnailUrl: placeholderThumbnail,
      videos: [
        {
          id: "v4-2-1",
          url: "#coming-soon",
          title: "Execute in 20 Minutes or Less",
          duration: "4 min",
          description: "Compress your weekly action into a tight, focused, repeatable 20-minute structure that you won't skip.",
          transcript: `
              You've identified your weekly non-negotiable. Now you need to execute it in 20 minutes or less.
              Why 20 minutes?
              Because if it takes longer, you'll start skipping it when life gets chaotic. And when you skip it, the program starts to die.
              Your weekly non-negotiable must be:
              Tight (no wasted time)
              Focused (one clear purpose)
              Repeatable (same structure every week)
              Most leaders let their weekly action balloon into an hour-long conversation. That's how it becomes skipable.
              Watch how to compress it:
              Example: Weekly House Meeting
              ❌ WRONG WAY (60+ minutes):
              Spend 15 minutes waiting for everyone to show up
              Spend 20 minutes on unstructured check-ins
              Let conflicts turn into 30-minute debates
              Allow tangents and side conversations
              End with no clear outcomes
              ✅ RIGHT WAY (20 minutes):
              Start exactly on time (7:00 PM)
              5 min: Quick wins from the week (one sentence per person)
              10 min: Address one issue or one topic (preset agenda)
              5 min: Upcoming week expectations and reminders
              End exactly at 7:20 PM
              Example: Weekly Job Search Review
              ❌ WRONG WAY (45+ minutes):
              Review every application in detail
              Troubleshoot resume issues
              Discuss job market challenges
              Provide one-on-one coaching
              ✅ RIGHT WAY (20 minutes):
              Each resident reports: Number of applications submitted this week
              Anyone under 5 applications gets reminder of requirement
              Quick wins celebrated (interviews scheduled, jobs secured)
              Next week's target set
              Done
              See the difference?
              The 20-minute version still accomplishes the goal: accountability, progress tracking, engagement.
              But it doesn't turn into therapy, coaching, or problem-solving. Those can happen at other times.
              Your weekly non-negotiable has ONE job: Keep the program alive.
              Here's your action:
              Take your weekly non-negotiable and break it into a 20-minute structure:
              Minutes 0-5: _________________________________________________
              Minutes 5-15: ________________________________________________
              Minutes 15-20: _______________________________________________
              Then execute it this week and time yourself.
              If it goes over 20 minutes, revise your structure and try again next week.
              Submit your timed execution in the app.
              Next.

          `,
        },
      ],
      useJournalEntry: true,
      journalPrompts: {
        title: "Journal Prompts",
        introduction: "Go to your electronic journal and reflect:",
        prompts: [
          {
            question:
              "What do I use my weekly non-negotiable as an excuse to avoid?",
            context: `Be honest.
              Do you let your house meeting turn into a 90-minute venting session because you don't want to have hard one-on-one conversations?
              Do you let your job search review become life coaching because you're avoiding enforcement?
              What are you hiding from by expanding your weekly action beyond 20 minutes?
              `,
            guidance: `Write about it.
              `,
          },
        ],
      },
      resources: [
        {
          id: "r4-2-1",
          title: "20-Minute Execution Template",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r4-2-2",
          title: "20-Minute Structure Examples",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r4-2-3",
          title: "Time Compression Checklist",
          type: "pdf",
          url: "#coming-soon",
        },
      ],
      isCompleted: false,
      duration: "30 min",
      applyPrompt: "",
      applyInputType: "",
      buildAction: {
        title: "Execute in 20 Minutes or Less",
        instructions: `Break your weekly non-negotiable into a 20-minute structure: 
          Minutes 0-5: What happens?
          Minutes 5-15: What happens?
          Minutes 15-20: What happens?
          Execute it this week and time yourself.

          `,
        submissionTypes: ["text"],
        placeholder: "Submit your timed execution (proof you completed it in 20 minutes or less) here...",
        required: true,
        acceptedFileTypes: [],
        minFiles: 0,
        maxFiles: 0,
      },
    },
    {
      id: "4-3",
      title: "Documentation & Progress Tracking",
      description: "",
      thumbnailUrl: placeholderThumbnail,
      videos: [
        {
          id: "v4-3-1",
          url: "#coming-soon",
          title: "Protect It Above Everything Else",
          duration: "4 min",
          description: "",
          transcript: `
            You've identified your weekly non-negotiable. You've timed it to 20 minutes.
            Now comes the hardest part: Protecting it.
            Every week, something will try to take its place:
            "Can we move the house meeting to next week? I have a conflict."
            "I need to go to this networking event on Monday at 7 PM."
            "A resident is in crisis—I don't have time for the budget review this week."
            Here's what you need to understand:
            Your weekly non-negotiable is the thing that PREVENTS crises from becoming catastrophic.
            When you skip your house meeting for one week, conflicts don't get addressed. They escalate. By week 3, you have a full-blown crisis that takes 10 hours to resolve.
            When you skip your job search review, residents stop applying. By week 4, no one is employed and your Level 2 outcome is dead.
            When you skip your budget tracker review, financial discipline disappears. By week 3, no one is saving and your measurable promise is broken.
            Your weekly non-negotiable isn't just important. It's the structural pillar holding everything up.
            Here's how you protect it:
            Rule 1: It happens the same day, same time, every single week.
            No rescheduling. No "let's do it Tuesday instead." Same day. Same time. Always.
            Rule 2: Nothing gets scheduled over it.
            Not meetings. Not events. Not "emergencies." You protect this time like your program depends on it.
            Rule 3: Residents know it's non-negotiable.
            They don't ask to skip it. They don't negotiate. They know it happens every week without exception.
            Listen to how this sounds:
            Resident: "Can we skip the house meeting this week? I have a job interview Monday at 7."
            You: "House meeting is 7:00-7:20. Your interview is at what time?"
            Resident: "7:00."
            You: "Reschedule your interview to before 7 or after 7:20. The meeting happens at 7."
            That's protection.
            No apology. No negotiation. The meeting happens.
            Here's your action:
            Write your protection rules for your weekly non-negotiable.
            Include:
            What you WON'T reschedule it for
            What you WON'T let replace it
            How you'll communicate this to residents
            Then practice saying "No, this meeting happens every week at this time" without softening.
            Submit your protection plan in the app.
            Almost done.
          `,
        },
      ],
      useJournalEntry: true,
      journalPrompts: {
        title: "Journal Prompts",
        introduction: "Go to your electronic journal and reflect:",
        prompts: [
          {
            question:
              "What am I willing to sacrifice to protect my weekly non-negotiable?",
            context: `
              Will you miss networking events?
              Will you say no to lunch meetings during that time?
              Will you turn down opportunities that conflict?
              What are you actually willing to give up to keep this action sacred?

              `,
            guidance: `Write about the trade-offs you're afraid to make.
              `,
          },
        ],
      },
      resources: [
        {
          id: "r4-3-1",
          title: "Protection Rules Template",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r4-3-2",
          title: "Common Threats to Your Weekly Action",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r4-3-3",
          title: "Weekly Execution Tracker",
          type: "pdf",
          url: "#coming-soon",
        },
      ],
      isCompleted: false,
      duration: "30 min",
      applyPrompt: "",
      applyInputType: "",
      buildAction: {
        title: "Protect It Above Everything Else",
        instructions: `
          Write your protection rules: What you won't reschedule it for, what you won't let replace it, how you'll communicate this to residents.
          Practice saying "No, this meeting happens every week at this time" without softening.
          `,
        submissionTypes: ["text"],
        placeholder: "Submit your protection plan here...",
        required: true,
        acceptedFileTypes: [],
        minFiles: 0,
        maxFiles: 0,
      },
    },
    {
      id: "4-4",
      title: "Execute and Prove It",
      description: "",
      thumbnailUrl: placeholderThumbnail,
      videos: [
        {
          id: "v4-4-1",
          url: "#coming-soon",
          title: "When Residents Resist Check-Ins",
          duration: "4 min",
          description: "",
          transcript: `
            This is the moment of truth.
            You've identified your weekly non-negotiable. You've structured it to 20 minutes. You've created protection rules.
            Now you execute it for 4 consecutive weeks and prove you can hold it.
            Here's what "prove it" means:
            Week 1: Execute it on the scheduled day and time
            Week 2: Execute it on the scheduled day and time
            Week 3: Execute it on the scheduled day and time
            Week 4: Execute it on the scheduled day and time
            Same day. Same time. Every week. No exceptions.
            If you skip even one week, you start over.
            Why?
            Because this is the test of whether you can actually maintain structure under pressure.
            Programs fail when leaders can't hold consistency. This lesson trains you to hold it.
            Here's what will try to stop you:
            Week 1: You'll be tempted to reschedule because of a conflict
            Week 2: You'll be tired and want to skip
            Week 3: An "emergency" will pop up right at your scheduled time
            Week 4: You'll feel like you've proven it and can take a break
            Don't.
            Execute all 4 weeks. On time. Every time.
            Here's your final action for Level 4:
            Execute your weekly non-negotiable for 4 consecutive weeks.
            After each execution, submit:
            Date and time you executed it
            How long it took
            What threatened it that week
            Whether you held the structure
            After 4 weeks, you pass Level 4.
            If you skip a week, you start the 4-week count over.
            This is how you prove you can lead with structure.
            Let's go.
          `,
        },
      ],
      useJournalEntry: true,
      journalPrompts: {
        title: "Journal Prompts",
        introduction: "Go to your electronic journal and reflect:",
        prompts: [
          {
            question: "Now that I've executed the same action for 4 weeks straight, what do I notice about my program and myself?",
            context: `
              Has the program stabilized?
              Have residents started to expect it?
              Do you feel more grounded?
              Or did it feel like a burden you had to force yourself to do?
              `,
            guidance: `
              Write about what 4 weeks of consistency revealed.
              `,
          },
        ],
      },
      resources: [
        {
          id: "r4-4-1",
          title: "4-Week Execution Challenge",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r4-4-2",
          title: "Execution Proof Checklist",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r4-4-3",
          title: "What to Do When You Skip a Week",
          type: "pdf",
          url: "#coming-soon",
        },
      ],
      isCompleted: false,
      duration: "30 min",
      applyPrompt: "",
      applyInputType: "",
      buildAction: {
        title: "Execute and Prove It",
        instructions: `
          Execute your weekly non-negotiable for 4 consecutive weeks on the same day and time.
          Document each execution.
          `,
        submissionTypes: ["text", "file"],
        placeholder: "Submit proof of 4 consecutive weeks (photos, logs, whatever proves it happened) here...",
        required: true,
        acceptedFileTypes: ["image/*", ".pdf", ".doc", ".docx"],
        minFiles: 0,
        maxFiles: 4,
      },
    },
    {
      id: "4-5",
      title: "Level 4 Complete",
      description: "",
      thumbnailUrl: placeholderThumbnail,
      videos: [
        // insert cute animation here
      ],
      objectives: ["", "", "", ""],
      keyTakeaways: ["", "", "", ""],
      resources: [
        {
          id: "r4-5-1",
          title: "Level 1 Completion Certificate",
          type: "pdf",
          url: "#coming-soon",
        },
        {
          id: "r4-5-2",
          title: "Level 2 Preview Guide",
          type: "pdf",
          url: "#coming-soon",
        },
      ],
      isCompleted: false,
      duration: "20 min",
      completionChecklist: {
        heading: "Level 2 Completion Checklist",
        readyWhenLabel: "You are ready for Level 3 when:",
        readyWhen: `You can point to 4 weeks of proof showing you executed the same action, same day, same time, without exception—and your program is more stable because of it.
.`,
        items: [
          "Weekly non-negotiable identified and tied to Level 2 outcomes",
          "Action executed in 20 minutes or less consistently",
          "4 consecutive weeks of execution documented with proof",
          "No skipped weeks (or emergency makeups completed within 48 hours)",
        ],
      },
      useJournalEntry: true,
      journalPrompts: {
        title: "Final Reflection",
        introduction:
          "Go to your electronic journal and reflect on completing Level 3:",
        prompts: [
          {
            question: "Now that I've proven I can hold one weekly action for 4 straight weeks, what does that say about my ability to lead this program for the long term?",
            context: `
              You went from:
              Level 1: "I have a story and a foundation"
              Level 2: "I have measurable outcomes"
              Level 3: "I have one boundary I'll enforce"
              Level 4: "I have one action I'll protect every single week"
              How does 4 weeks of consistency change how you see yourself?
              Do you trust yourself more?
              Do you feel more capable?
              Or do you feel exhausted and overwhelmed?
              `,
            guidance: "Write about what consistency revealed about your capacity to lead.",
          },
        ],
      },
    },
  ],
  executionTasks: [
    {
      id: "e4-1",
      title: "Identify Your Weekly Non-Negotiable",
      description:
        'Answer: "If I could only do ONE thing every week to keep this program alive, what would it be?" Make it specific. Include the day and time. Examples: "Conduct house meeting every Monday at 7 PM" or "Review job search progress every Friday at 3 PM".',
      proofType: "text",
      linkedLessonId: "4-1",
      isCompleted: false,
      status: "not_started",
    },
    {
      id: "e4-2",
      title: "Execute in 20 Minutes or Less",
      description:
        "Break your weekly non-negotiable into a 20-minute structure: Minutes 0-5, Minutes 5-15, Minutes 15-20. Execute it this week and time yourself. If it goes over 20 minutes, revise and try again.",
      proofType: "text",
      linkedLessonId: "4-2",
      isCompleted: false,
      status: "not_started",
    },
    {
      id: "e4-3",
      title: "Protect It Above Everything Else",
      description:
        'Write your protection rules: What you won\'t reschedule it for, what you won\'t let replace it, how you\'ll communicate this to residents. Practice saying "No, this meeting happens every week at this time" without softening.',
      proofType: "text",
      linkedLessonId: "4-3",
      isCompleted: false,
      status: "not_started",
    },
    {
      id: "e4-4",
      title: "Execute and Prove It",
      description:
        "Execute your weekly non-negotiable for 4 consecutive weeks on the same day and time. Document each execution. Submit proof of 4 consecutive weeks (photos, logs, whatever proves it happened).",
      proofType: "text",
      linkedLessonId: "4-4",
      isCompleted: false,
      status: "not_started",
    },
  ],
};
