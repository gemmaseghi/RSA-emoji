<!-- experiment 2: emoji semantics -->

<template>
  <Experiment title="rsa emoji experiment">
    <InstructionScreen :title="'Welcome'">
      <p>Thank you for deciding to participate in our experiment!</p>
      <p>
        In this experiment, you will be asked to rate the emotional states expressed by emojis.
      </p>
      <p>Click “Next” to read the instructions.</p>
    </InstructionScreen>

    <InstructionScreen :title="'Instruction'">
      <p>On each trial, you will see a common emoji.</p>
      <p>
        Your task is to rate the emotional state you associate with that emoji in terms of two dimensions:
      </p>
      <ul>
        <li>
          <strong>Valence</strong>: how negative or positive the emotion was, and
        </li>
        <li>
          <strong>Arousal</strong>: how calm/subdued or intense/arousing the emotion was (regardless of whether the emotion was positive or negative).
        </li>
      </ul>
      <p>
        Please rely on your intuition and do not worry about whether you use those specific
        emojis in your daily life, or how they might be used in different
        subcultures. There are no right or wrong answers.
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
        <p>Please consider this emoji:</p>
        <p v-if="trial.trialType === 'attention'">
          For this trial, please set {{ trial.attentionCheckV }} for the first
          scale and {{ trial.attentionCheckA }} for the second
        </p>
        <img :src="`img/${trial.emoji}.png`" style="width: 100px" />

        <div class="rating-section">
        <p>
         How negative or positive is the emotional state this emoji expresses?
        </p>

        <RatingInput
          :count="9"
          left="very negative"
          right="very positive"
          :response.sync="trial.valence"
        />
        </div>

        <div class="rating-section">
        <p>
          How calm/subdued or intense/arousing is the emotional state this emoji expresses?
        </p>

        <RatingInput
          :count="9"
          left="very calm/subdued"
          right="very intense/arousing"
          :response.sync="trial.arousal"
        />
        </div>

        <button
          v-if="trial.arousal != 0 && trial.valence != 0"
          style="margin-top: 18px"
          @click="
            $magpie.measurements.emoji = trial.emoji;
            $magpie.measurements.valence = trial.valence;
            $magpie.measurements.arousal = trial.arousal;
            $magpie.measurements.trialType = trial.trialType;
            $magpie.measurements.attentionCheckV = trial.attentionCheckV;
            $magpie.measurements.attentionCheckA = trial.attentionCheckA;
            $magpie.measurements.isPassedAttention =
              trial.trialType === 'trial' ||
              (trial.attentionCheckV === trial.valence &&
                trial.attentionCheckA === trial.arousal);
            $magpie.saveAndNextScreen();
          "
        >
          Next
        </button>
      </Slide>
    </Screen>

    <Screen>
      <Slide>
        <h3>Additional information</h3>
        <strong>1. What is your age?</strong>
        <p>
          <label>
            <input v-model="demographic.age" type="number" max="110" />
          </label>
        </p>
        <p>
          <label>
            <strong>2. What is your gender?</strong>
            <DropdownInput
              :options="['', 'female', 'male', 'other', 'prefer not to say']"
              :response.sync="demographic.gender"
            />
          </label>
        </p>

        <p>
          <strong>
            3. How frequently do you use or encounter emojis in your daily
            life?
          </strong>
        </p>
        <RatingInput
          left="Never"
          right="In almost all texts"
          :response.sync="demographic.emojiUsage"
        />
        <p>
          <label>
            <strong> 4. Where do you currently live? </strong>
            <DropdownInput
              :options="COUNTRIES"
              :response.sync="demographic.country"
            />
          </label>
        </p>
        <p><strong> Further comments (optional) </strong></p>
        <TextareaInput :response.sync="demographic.comments" />

        <p v-if="!demographicComplete" style="margin-top: 18px">
          Please answer questions 1–4 to submit your results.
        </p>
        <button
          :disabled="!demographicComplete"
          style="margin-top: 18px"
          @click="
            $magpie.addExpData({
              age: demographic.age,
              gender: demographic.gender,
              country: demographic.country,
              emojiUsage: demographic.emojiUsage,
              comments: demographic.comments
            });
            $magpie.nextScreen();
          "
        >
          Submit results
        </button>
      </Slide>
    </Screen>
    <!-- This screen will ask some optional questions about the
           participant's background, like age, gender etc. -->
    <!-- <PostTestScreen /> -->

    <!-- While setting your experiment mode to 'debug' in the magpie config
       this screen will show the results of the current experiment directly.
       Once you switch to directLink or prolific
       this screen will submit the results to your magpie backend -->
    <!-- <DebugResultsScreen /> -->
    <SubmitResultsScreen />
  </Experiment>
</template>

<script>
import _ from 'lodash';
import { COUNTRIES_LIST } from '@/data/countryList';

const EMOJIS = [
  'angry',
  'basketball',
  'blush',
  'coffee',
  'confounded',
  'confused',
  'croissant',
  'slightly_frowning_face',
  'slightly_smiling_face',
  'cry',
  'disappointed',
  'white_frowning_face',
  'face_holding_back_tears',
  'fire',
  'grin',
  'heart_eyes',
  'hugging_face',
  'persevere',
  'pizza',
  'relaxed',
  'relieved',
  'roller_coaster',
  'hankey',
  'smile',
  'smiley',
  'smiling_face_with_3_hearts',
  'sob',
  'star_struck',
  'sweat',
  'tired_face',
  'weary'
];

const STATES = [1, 2, 3, 4, 5];

export default {
  name: 'AppExperiment1',
  data() {
    return {
      trials: this.makeTrials(),
      COUNTRIES: COUNTRIES_LIST.map((c) => c.name),
      demographic: {
        age: null,
        gender: null,
        emojiUsage: null,
        country: null,
        comments: ''
      }
    };
  },
  computed: {
    demographicComplete() {
      const d = this.demographic;
      return (
        d.age !== null &&
        d.age !== '' &&
        !!d.gender &&
        d.emojiUsage !== null &&
        !!d.country &&
        d.country !== 'Select country'
      );
    }
  },
  methods: {
    makeTrials() {
      const emojiTrials = _.shuffle(EMOJIS); // main stimuli (10)
      const n = emojiTrials.length;

      // const attentionPositions = new Set([
      //   Math.floor(n / 3),
      //   Math.floor((2 * n) / 3)
      // ]);

      const attentionPositions = [Math.floor(n / 3), Math.floor((2 * n) / 3)];

      const trials = [];

      for (let i = 0; i < n; i++) {
        if (attentionPositions.includes(i)) {
          trials.push({
            trialType: 'attention',
            attentionCheckV: _.sample(STATES), // convenient sampling from 1-5
            attentionCheckA: _.sample(STATES),
            emoji: 'arrow_down', // resample from the pool
            arousal: 0,
            valence: 0
          });
        }

        trials.push({
          trialType: 'trial',
          attentionCheckV: 0,
          attentionCheckA: 0,
          emoji: emojiTrials[i],
          arousal: 0,
          valence: 0
        });
      }

      return trials;
    }
  }
};
</script>

<style>
#debugging {
  font-size: 10px;
}

.rating-section {
  margin-top: 50px;
  margin-bottom: 50px;
}

.rating-section p {
  margin-bottom: 20px;
}

</style>
