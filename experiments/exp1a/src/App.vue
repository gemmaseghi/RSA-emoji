<!-- experiment 1a: literal semantics -->

<template>
  <Experiment title="rsa emoji experiment">
    <InstructionScreen :title="'Welcome'">
      <p>Thank you for deciding to participate in our experiment!</p>
      <p>
        In this experiment, you will be asked to judge how well certain adjectives apply to evaluations of everyday experiences expressed in star ratings.
      </p>

      <p>Click “Next” to read the instructions.</p>
    </InstructionScreen>

    <InstructionScreen :title="'Instruction'">
      <p>
        On each trial, you will see a person's rating of a certain experience.
      </p>
      <p>
        The rating is presented as <strong>“X out of 5 stars”</strong>, where 1
        star represents the lowest possible rating and 5 stars represents the
        highest possible rating.
      </p>

      <p>You will then see a sentence describing the experience through the use of an adjective.</p>
      <p>
        Your task is to judge how appropriate the adjective used in the sentence is given the star rating.
      </p>
      <p>Click “Next” to begin.</p>
    </InstructionScreen>

    <!-- We iterate over our experiment trials -->

    <!-- and display a screen with a slider rating task
             using the built-in SliderScreen component -->

    <Screen
      v-for="(trial, i) in trials"
      :key="i"
      :progress="i / trials.length"
    >
      <Slide>
        <p id="given">
          {{ trial.person }} {{ trial.context.action }} and rated it as
          <strong> {{ trial.state }} out of 5 stars.</strong>
        </p>

         <p v-if="trial.trialType === 'trial'" id="trial-sentence">
          <strong
            >"{{ trial.person }} thought that the {{ trial.context.item }} was
            <span id="trial-state">{{ trial.adj }}.</span>"</strong
          >
        </p>

        <p v-else id="trial-sentence">
          <strong
            >"{{ trial.person }} thought that the {{ trial.context.item }} was
            <span id="trial-state">{{ trial.adj }}.</span>
            For this trial, please select {{ trial.attentionCheck }} on the
            scale."</strong
          >
        </p>

        <p id="given">How appropriate is the <u>adjective</u> in the sentence given the star rating?</p>

        <p id="ratingReminder">
          Reminder: 1 star is the lowest possible rating and 5 stars is the
          highest possible rating.
        </p>

        <RatingInput
          :count="9"
          left="not appropriate at all"
          right="very appropriate"
          :response.sync="trial.applicability"
        />

        <button
          v-if="trial.applicability != null && trial.applicability !== 0"
          style="margin-top: 18px"
          @click="
            $magpie.measurements.context = trial.context.item;
            $magpie.measurements.state = trial.state;
            $magpie.measurements.adj = trial.adj;
            $magpie.measurements.applicability = trial.applicability;
            $magpie.measurements.trialType = trial.trialType;
            $magpie.measurements.attentionCheck = trial.attentionCheck;
            $magpie.measurements.isPassedAttention =
              trial.trialType === 'trial' ||
              trial.attentionCheck === trial.applicability;
            $magpie.saveAndNextScreen();
          "
        >
          Next
        </button>
      </Slide>
    </Screen>

    <!-- This screen will ask some optional questions about the
           participant's background, like age, gender etc. -->
    <PostTestScreen />
    <!-- <template #default="{ measurements }">

    <p>Which best describes you?</p>
    <select v-model="measurements.gender">
      <option value="">Prefer not to say</option>
      <option value="male">Man</option>
      <option value="female">Woman</option>
      <option value="other">Another identity</option>
    </select>
  </template> -->

    <!-- While setting your experiment mode to 'debug' in the magpie config
       this screen will show the results of the current experiment directly. Once you switch to directLink or prolific
       this screen will submit the results to your magpie backend -->
    <SubmitResultsScreen />
  </Experiment>
</template>

<script>
import _ from 'lodash';
import { COUNTRIES_LIST } from '@/data/countryList';

const CONTEXTS = [
  { action: 'went to an amusement park', item: 'amusement park' },
  { action: 'tried a pizza', item: 'pizza' },
  { action: 'watched a basketball match', item: 'basketball match' },
  { action: 'tried a croissant', item: 'croissant' },
  { action: 'tried a coffee', item: 'coffee' },
];

const STATES = [1, 2, 3, 4, 5];
const ADJECTIVES = ['terrible', 'bad', 'okay', 'good', 'amazing'];
const PERSONS = [
  'Alice',
  'Bob',
  'Chris',
  'Dani',
  'Emma',
  'Liam',
  'Noah',
  'Olivia',
  'Mia',
  'Lucas',
  'Sophia',
  'James',
  'Emily',
  'Daniel',
  'Sarah',
  'Michael',
  'Anna',
  'David',
  'Laura',
  'John',
  'Lisa',
  'Mark',
  'Julia',
  'Paul',
  'Tom'
];

export default {
  name: 'AppExperiment1',
  data() {
    return {
      trials: this.makeTrials(),
      COUNTRIES: COUNTRIES_LIST.map((c) => c.name),
      demographic: { age: null, gender: null, proficiency: null, country: null }
    };
  },

  methods: {
    makeTrials() {
      // 1) Build 5 × 5 combo list (25 trials)
      const combos = [];
      for (const state of STATES) {
        for (const adj of ADJECTIVES) {
          combos.push({ state, adj });
        }
      }

      const shuffledCombos = _.shuffle(combos);
      const shuffledPersons = _.shuffle(PERSONS);

      const nMain = shuffledCombos.length;

      const attentionPositions = [
        Math.floor(nMain / 3),
        Math.floor((2 * nMain) / 3)
      ];

      const trials = [];

      for (let i = 0; i < nMain; i++) {
        // insert attention BEFORE this main trial
        if (attentionPositions.includes(i)) {
          trials.push({
            trialType: 'attention',
            attentionCheck: _.sample(STATES),
            person: _.sample(PERSONS), // can repeat
            context: _.sample(CONTEXTS),
            state: _.sample(STATES),
            adj: _.sample(ADJECTIVES),
            applicability: 0
          });
        }

        // main trial
        trials.push({
          trialType: 'trial',
          attentionCheck: null,
          person: shuffledPersons[i], // unique per main trial
          context: _.sample(CONTEXTS),
          state: shuffledCombos[i].state,
          adj: shuffledCombos[i].adj,
          applicability: 0
        });
      }

      return trials;
    }
  }
};
</script>

<style>
/* p {
  font-weight: bold;
} */

#trial-context {
  font-size: 20px;
}

#trial-sentence {
  font-size: 19px;
}

#trial-state {
  font-weight: bold;
  text-decoration: underline;
}

#debugging {
  font-size: 10px;
}

#question {
  font-style: italic;
}

#ratingReminder {
  font-size: 14px;
  font-style: italic;
  color: gray;
}

/* #given {
  font-size: 16px;
} */
</style>
