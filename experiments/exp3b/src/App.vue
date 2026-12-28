<!-- experiment 3b: full interpretation, inferred emotion -->

<template>
  <Experiment title="text exchange">

    <InstructionScreen id="instruction" :title="'Instructions'">
      <p>
        In this experiment, you will be interacting with an imaginary friend who asked you to recommend an experience (for example, going to an amusement park or getting a meal at a restaurant).
        The friend then texts you about their experience, and you will be asked to make judgements based on their message.
      </p>
      <p>
        We will ask you multiple times about different friends and experiences, so please read each message carefully.
      </p>
      <p>
        Your task is to rate your friend's emotion based on their message, in
        terms of two dimensions:
      </p>
      <ul>
        <li>
          <b>Valence</b>: how negative or positive the emotion was, and
        </li>
        <li>
          <b>Arousal</b>: how calm/subdued or intense/arousing the emotion was
          (regardless of whether the emotion was positive or negative).
        </li>
      </ul>

      <DebugTrials v-if="$magpie.mode === 'debug'" :trials="trials" />
    </InstructionScreen>

    <Screen
      v-for="(trial, i) in trials"
      :key="i"
      :progress="(i + 1) / trials.length"
    >
      <Slide>
        <p>
          Yesterday, your friend {{ trial.person.name }} wanted to
          {{ trial.context.action }} and asked you for a recommendation. You
          suggested your favourite {{ trial.context.place }},
          {{ trial.context.placeName }}.
        </p>
        <button v-if="!trial.storyRead" @click="trial.storyRead = true">
          Continue
        </button>

        <template v-else>
          <p>
            Now you want to know how it went. Click the arrow button to send {{ trial.person.name }} the message.</p>
          <PhoneChat
            :name="trial.person.name"
            :message="'How was ' + trial.context.placeName + '?'"
            @end="trial.chatEnded = true"
                        :replyDelay="500"
            :endDelay="0"
          >
            <template #reply>
              The {{ trial.context.item }} was <span class="adj-emoji">{{ trial.adj }}<template v-if="trial.emoji">&nbsp;<img
                class="chat-emoji"
                :src="`img/${trial.emoji}.png`"
              /></template></span>
              <template v-if="trial.trialType === 'attention'">
                For this trial, please select {{ trial.attentionCheckV }} on the scale.
              </template>
            </template>
          </PhoneChat>
        </template>

        <br/><br/>

        <!-- attention checks only ask for valence -->
        <div v-if="trial.chatEnded">
          <div class="question-block">
            <p>
              How negative or positive do you think
              {{ trial.person.name }}’s emotional reaction to the
              {{ trial.context.item }} was?
            </p>
            <RatingInput
              :count="9"
              left="very negative"
              right="very positive"
              :response.sync="trial.inferredValence"
            />
          </div>

          <div v-if="trial.trialType === 'trial'" class="question-block">
            <p>
              How calm/subdued or intense/arousing do you think
              {{ trial.person.name }}’s emotional reaction to the
              {{ trial.context.item }} was?
            </p>
            <RatingInput
              :count="9"
              left="very calm/subdued"
              right="very intense/arousing"
              :response.sync="trial.inferredArousal"
            />
          </div>

          <button
            v-if="
              trial.inferredValence &&
              (trial.trialType === 'attention' || trial.inferredArousal)
            "
            style="margin-top: 18px"
            @click="
              $magpie.measurements.context = trial.context.item;
              $magpie.measurements.adj = trial.adj;
              $magpie.measurements.emoji = trial.emoji ? trial.emoji : 'null';
              $magpie.measurements.inferredValence = trial.inferredValence;
              $magpie.measurements.inferredArousal = trial.inferredArousal;
              $magpie.measurements.trialType = trial.trialType;
              $magpie.measurements.attentionCheckV = trial.attentionCheckV;
              $magpie.measurements.isPassedAttention =
                trial.trialType === 'trial' ||
                trial.attentionCheckV === trial.inferredValence;
              $magpie.saveAndNextScreen();
            "
          >
            Next
          </button>
        </div>
      </Slide>
    </Screen>

    <!-- This screen will ask some optional questions about the
           participant's background, like age, gender etc. -->
    <PostTestScreen />

    <!-- While setting your experiment mode to 'debug' in the magpie config
       this screen will show the results of the current experiment directly. Once you switch to directLink or prolific
       this screen will submit the results to your magpie backend -->
    <SubmitResultsScreen />
  </Experiment>
</template>

<script>
import _ from 'lodash';
import PhoneChat from "../../custom_components/PhoneChat.vue";
import DebugTrials from "../../custom_components/DebugTrials.vue";
// import { COUNTRIES_LIST } from '@/data/countryList';

const CONTEXTS = [
  { action: 'go to an amusement park', item: 'amusement park', place: 'one', placeName: 'Dome Park' },
  { action: 'try a pizza', item: 'pizza', place: 'pizzeria', placeName: 'Tony\'s' },
  { action: 'watch a basketball match', item: 'basketball match', place: 'arena', placeName: 'Bexfield' },
  { action: 'try a croissant', item: 'croissant', place: 'bakery', placeName: 'Pieb' },
  { action: 'try a coffee', item: 'coffee', place: 'café', placeName: 'Rivet' },
];

const STATES = [1, 2, 3, 4, 5, 6, 7, 8, 9]; // attention check targets, valence scale
const ALL_ADJECTIVES = ['good', 'amazing', 'okay', 'terrible', 'bad'];
const PERSONS = [
  { name: 'Alice', pronoun: 'she' },
  { name: 'Bob', pronoun: 'he' },
  { name: 'Chris', pronoun: 'he' },
  { name: 'Dani', pronoun: 'she' },
  { name: 'Emma', pronoun: 'she' },
  { name: 'Liam', pronoun: 'he' },
  { name: 'Noah', pronoun: 'he' },
  { name: 'Olivia', pronoun: 'she' },
  { name: 'Mia', pronoun: 'she' },
  { name: 'Lucas', pronoun: 'he' },
  { name: 'Sophia', pronoun: 'she' },
  { name: 'James', pronoun: 'he' },
  { name: 'Emily', pronoun: 'she' },
  { name: 'Daniel', pronoun: 'he' },
  { name: 'Sarah', pronoun: 'she' },
  { name: 'Michael', pronoun: 'he' },
  { name: 'Anna', pronoun: 'she' },
  { name: 'David', pronoun: 'he' },
  { name: 'Laura', pronoun: 'she' },
  { name: 'John', pronoun: 'he' },
  { name: 'Lisa', pronoun: 'she' },
  { name: 'Mark', pronoun: 'he' },
  { name: 'Julia', pronoun: 'she' },
  { name: 'Paul', pronoun: 'he' },
  { name: 'Tom', pronoun: 'he' },
  { name: 'Sam', pronoun: 'he' },
  { name: 'Peter', pronoun: 'he' }
]; // 27 names

// same emojis as in exp2 (images in public/img), split by valence so that
// adjective and emoji are always congruent
const POSITIVE_EMOJIS = [
  'blush',
  'face_holding_back_tears',
  'fire',
  'grin',
  'heart_eyes',
  'hugging_face',
  'relaxed',
  'relieved',
  'slightly_smiling_face',
  'smile',
  'smiley',
  'smiling_face_with_3_hearts',
  'star_struck'
];

// object emojis, each only used with its matching context item
const NEUTRAL_EMOJIS = {
  basketball: 'basketball match',
  coffee: 'coffee',
  croissant: 'croissant',
  pizza: 'pizza',
  roller_coaster: 'amusement park'
};

const NEGATIVE_EMOJIS = [
  'angry',
  'confounded',
  'confused',
  'cry',
  'disappointed',
  'hankey',
  'persevere',
  'slightly_frowning_face',
  'sob',
  'sweat',
  'tired_face',
  'weary',
  'white_frowning_face'
];

const EMOJIS_BY_ADJECTIVE = {
  good: POSITIVE_EMOJIS,
  amazing: POSITIVE_EMOJIS,
  okay: Object.keys(NEUTRAL_EMOJIS),
  bad: NEGATIVE_EMOJIS,
  terrible: NEGATIVE_EMOJIS
};

const sampleEmoji = (adj, exclude = []) =>
  _.sample(_.difference(EMOJIS_BY_ADJECTIVE[adj], exclude));

// object emojis determine the context, otherwise it is random
const sampleContext = (emoji) =>
  emoji in NEUTRAL_EMOJIS
    ? CONTEXTS.find((c) => c.item === NEUTRAL_EMOJIS[emoji])
    : _.sample(CONTEXTS);

export default {
  name: 'AppExperiment3b',
  components: { DebugTrials, PhoneChat },
  data() {
    return {
      trials: this.makeTrials()
    };
  },

  methods: {
    makeTrials() {
      // each adjective once with a congruent emoji (none repeated) and once without
      const usedEmojis = [];
      const items = ALL_ADJECTIVES.flatMap((adj) => {
        const emoji = sampleEmoji(adj, usedEmojis);
        usedEmojis.push(emoji);
        return [{ adj, emoji }, { adj, emoji: null }];
      });

      // random order, but never the same adjective in two consecutive main trials
      let order;
      do {
        order = _.shuffle(items);
      } while (order.some((item, i) => i > 0 && item.adj === order[i - 1].adj));

      const makeTrial = (trialType, { adj, emoji }, person) => ({
        trialType,
        attentionCheckV: trialType === 'attention' ? _.sample(STATES) : null,
        person,
        context: sampleContext(emoji),
        adj,
        emoji,
        inferredValence: 0,
        inferredArousal: 0,
        storyRead: false,
        chatEnded: false
      });

      // unique person per main trial
      const persons = _.sampleSize(PERSONS, order.length);
      const trials = order.map((item, i) => makeTrial('trial', item, persons[i]));

      // insert attention checks after 1/3 and 2/3 of the main trials (last one
      // first, so that the earlier position doesn't shift)
      [2 / 3, 1 / 3].forEach((fraction) => {
        const adj = _.sample(ALL_ADJECTIVES);
        const item = { adj, emoji: sampleEmoji(adj) };
        trials.splice(
          Math.floor(order.length * fraction),
          0,
          makeTrial('attention', item, _.sample(PERSONS))
        );
      });

      return trials;
    }
  }
};
</script>

<style>

#trial-context {
  font-size: 20px;
}

#trial-sentence {
  font-size: 20px;
}

#instruction {
  font-size: 16px;
}

#trial-emoji {
  font-size: 22px;
}

/* keep the emoji on the same line as the adjective */
.adj-emoji {
  white-space: nowrap;
}

.chat-emoji {
  height: 1.3em;
  vertical-align: middle;
}

#debugging {
  font-size: 10px;
}

#question {
  font-style: bold;
}

#ratingReminder {
  font-size: 14px;
  font-style: italic;
  color: gray;
}

.question-block {
  margin-bottom: 40px;
}

.question-block p {
  margin-bottom: 0;
}

.question-block .rating .options {
  margin: 10px 0 0;
}
</style>
