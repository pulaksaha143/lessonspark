export const SAMPLE_LESSON = {
  lessonTitle: 'The Water Cycle & Earth Systems',
  gradeLevel: 'Grades 6–8',
  themeColor: 'pastel-blue',
  slides: [
    {
      layout: 'cover',
      badge: "TODAY'S CLASSROOM LESSON",
      title: 'The Water Cycle & Earth Systems',
      subtitle:
        'Every drop of water on Earth is part of a closed, planet-wide recycling system. Powered by **solar energy** and pulled downward by **gravity**, water continuously shifts between liquid, gas, and ice across oceans, skies, and land.',
    },
    {
      layout: 'goals',
      title: 'What We Will Discover Today',
      subtitle: 'Our learning goals for this class',
      items: [
        'Trace how **solar heat** and **gravity** drive the continuous movement of water.',
        'Distinguish between **evaporation**, **transpiration**, **condensation**, and **precipitation**.',
        'Explain how the water cycle sustains ecosystems and local weather patterns.',
      ],
    },
    {
      layout: 'process_flow',
      title: 'Water Cycle Flowchart',
      subtitle: 'Step-by-step visual map',
      steps: [
        'Solar Heating',
        'Evaporation & Transpiration',
        'Condensation',
        'Precipitation',
        'Runoff & Aquifers',
      ],
      didYouKnow:
        'About 97% of all water on Earth is salty ocean water, while less than 1% is easily accessible freshwater in rivers, lakes, and shallow aquifers.',
    },
    {
      layout: 'concept_cards',
      title: 'Key Ideas to Remember',
      subtitle: 'Let’s break down the big concepts',
      cards: [
        {
          heading: 'Evaporation & Transpiration',
          body: 'Solar radiation heats surface water in **oceans, lakes, and rivers**, turning it into **water vapor**. Plants also release vapor through leaf pores in **transpiration**.',
        },
        {
          heading: 'Condensation',
          body: 'As warm vapor rises into cooler air, it loses thermal energy and condenses onto tiny dust particles to form liquid **droplets** and **clouds**.',
        },
      ],
    },
    {
      layout: 'concept_cards',
      title: 'More Key Ideas',
      subtitle: 'Moving back down to Earth',
      cards: [
        {
          heading: 'Precipitation',
          body: 'When cloud droplets collide and grow too heavy for rising air currents, **gravity** pulls them back down as **rain**, **snow**, **sleet**, or **hail**.',
        },
        {
          heading: 'Runoff & Infiltration',
          body: 'Fallen water flows over land as **surface runoff** into streams and oceans, or soaks into soil (**infiltration**) to recharge underground **aquifers**.',
        },
      ],
    },
    {
      layout: 'vocab_cards',
      title: 'Word Explorer',
      subtitle: 'New words & everyday comparisons',
      cards: [
        {
          word: 'Transpiration',
          meaning: 'Release of water vapor from plant leaves into the air.',
          analogy: 'Works like invisible sweating by forests that adds humidity.',
        },
        {
          word: 'Condensation',
          meaning: 'Gas cooling down and changing back into a liquid.',
          analogy: 'Like moisture beads forming on a cold glass on a warm day.',
        },
        {
          word: 'Infiltration',
          meaning: 'Water soaking downward through soil and porous rock.',
          analogy: 'Like water slowly trickling through a sand filter.',
        },
      ],
    },
    {
      layout: 'comparison_table',
      title: 'Evaporation vs. Condensation vs. Precipitation',
      subtitle: 'Spot the differences side by side',
      headers: ['Process', 'State Change', 'What Drives It', 'Everyday Example'],
      rows: [
        ['Evaporation', 'Liquid to Gas', 'Solar heat energy', 'Wet puddle drying in sun'],
        ['Condensation', 'Gas to Liquid', 'Cooling air temperature', 'Drops on a cold glass'],
        ['Precipitation', 'Liquid/Solid falls', 'Gravity on heavy drops', 'Rain, snow, or hail falling'],
      ],
    },
    {
      layout: 'split_highlight',
      title: 'In Real Life & Common Mistakes',
      subtitle: 'Where we see this + traps to avoid',
      leftTitle: 'Why Coastal Cities Get More Rain',
      leftBody:
        'On warm summer afternoons near the ocean, sunlight evaporates huge amounts of seawater. Sea breezes push moist air inland, where it cools, condenses into clouds, and brings afternoon rain.',
      leftTakeaway: 'Local weather depends on nearby evaporation and wind patterns.',
      rightTitle: 'Watch Out: Myth vs. Reality',
      rightItems: [
        {
          label: 'Myth: Clouds are made of invisible water vapor gas.',
          text: 'Reality: Clouds are billions of tiny liquid droplets or ice crystals.',
          tone: 'warn',
        },
        {
          label: 'Myth: Rainwater disappears once it hits the ground.',
          text: 'Reality: It recycles through runoff, aquifers, and evaporation.',
          tone: 'warn',
        },
      ],
    },
    {
      layout: 'fill_blanks',
      title: 'Class Challenge: Fill in the Blanks',
      subtitle: 'Use the Word Bank to complete each sentence',
      wordBank: ['thermal energy', 'condensation', 'gravity', 'transpiration'],
      sentences: [
        '1. The sun provides _____ that causes liquid ocean water to evaporate.',
        '2. Plants release water vapor from their leaves through _____.',
        '3. When rising vapor cools and turns into cloud droplets, _____ occurs.',
        '4. Precipitation falls to Earth because _____ pulls heavy droplets down.',
      ],
    },
    {
      layout: 'quiz_mcq',
      title: 'Quick Class Quiz',
      subtitle: 'Raise your hand for A, B, C, or D',
      questions: [
        {
          question: '1. What energy source powers evaporation in the water cycle?',
          options: ['A) Wind currents', 'B) Solar thermal energy', 'C) Ocean waves', 'D) Magnetism'],
          answer: 'B',
        },
        {
          question: '2. Which process turns water vapor directly into cloud droplets?',
          options: ['A) Condensation', 'B) Infiltration', 'C) Runoff', 'D) Precipitation'],
          answer: 'A',
        },
      ],
    },
    {
      layout: 'discussion',
      title: 'Think, Pair & Share',
      subtitle: 'Discuss with your partner, then share with class',
      prompts: [
        '1. Why does water vapor condense into clouds as it rises higher in the sky?',
        '2. How can paving roads or cutting down forests change infiltration and runoff?',
      ],
      exitTicket: 'Name one stage of the water cycle and one real-world place where you see it.',
    },
    {
      layout: 'teacher_key',
      title: 'Teacher Cheat Sheet & Answer Key',
      subtitle: 'Skip or hide this slide while presenting to students',
      discussionPrompts: [
        'Which two forces drive the entire water cycle?',
        'How would a drought affect local groundwater aquifers?',
        'Where do students see condensation in daily life?',
      ],
      answerKey:
        'Blanks: 1. thermal energy, 2. transpiration, 3. condensation, 4. gravity. Quiz: 1-B, 2-A. Discussion: Higher altitude is cooler so vapor loses heat; paving cuts infiltration and increases runoff.',
    },
  ],
};
