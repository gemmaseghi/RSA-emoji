<!-- experiment 3a: full interpretation, inferred state and inferred goals -->

<template>
  <Experiment title="rsa emoji experiment 3a">
    <InstructionScreen :title="'Welcome'">

      <p>Thank you for participating in our experiment!</p>
      <p>
        In this experiment, you will be asked to judge ratings of everyday
        experiences based on short descriptions. TODO
      </p>
      <p>Click “Next” to read the instructions.</p>
      <pre v-if="$magpie.mode === 'debug'">{{ trials.map((t) => [t.trialType, t.person.name, t.context.item, t.adj, t.emoji, t.attentionCheck].join(' ')).join('\n') }}</pre>
    </InstructionScreen>


    <InstructionScreen id="instruction" :title="'Instructions'">
      <p>
        On each trial, you will see a short comment written by a person about an
        experience (for example, a movie or a restaurant meal). TODO
      </p>
      <p>You will be asked to make three judgments:</p>
      <ul>
        <li>
          How much the person
          <strong>
            truly liked the experience, as if they were giving a genuine rating
            on a scale
          </strong>
          from 1 star (not at all) to 5 stars (very much).
        </li>
        <li>
          How likely it is that the person wanted to
          <strong>communicate how much they liked it </strong>.
        </li>
        <li>
          How likely it is that the person wanted to
          <strong>communicate their emotional reaction</strong>.
        </li>
        <p>For example, if a person says:</p>
        <p style="font-style: italic">"The book was boring."</p>
        <p>
          The person might be trying to
          <strong>report their impression of the quality</strong> of the book.
          Alternatively, they might be trying to
          <strong>emphasize their emotional feeling</strong> about the book.
        </p>
        <p>
          The person
          <strong>may have more than one communicative goal </strong>at the same
          time.
        </p>
      </ul>

      <p>Click “Next” to begin.</p>
    </InstructionScreen>

    <Screen
      v-for="(trial, i) in trials"
      :key="i"
      :progress="(i + 1) / trials.length"
    >
      <Slide>
        <p>
          Imagine your friend {{ trial.person.name }} asked you yesterday for a
          {{ trial.context.item }} recommendation for later that day, and you
          suggested your favourite {{ trial.context.place }},
          {{ trial.context.placeName }}.
        </p>
        <button v-if="!trial.storyRead" @click="trial.storyRead = true">
          Next
        </button>

        <template v-else>
          <p>Today, you want to know how it went. Click the send button to message {{ trial.person.name }}.</p>
          <PhoneChat
            :name="trial.person.name"
            :message="'How was ' + trial.context.placeName + '?'"
            :reply="reply(trial)"
            @end="trial.chatEnded = true"
          />
        </template>

        <!-- ATTENTION CHECK -->
        <div v-if="trial.chatEnded && trial.trialType === 'attention'">
          <strong>
            How do you think {{ trial.person.name }} would have truly liked the
            experience?
          </strong>
          <p id="ratingReminder">
            as if they were giving a genuine rating on a star scale from 1 star
            (not at all) to 5 stars (very much)
          </p>

          <RatingInput
            :count="5"
            left="not at all"
            right="very much"
            :response.sync="trial.inferredState"
          />
          <button
            v-if="trial.inferredState != null && trial.inferredState !== 0"
            style="margin-top: 18px"
            @click="
              $magpie.measurements.context = trial.context.item;
              $magpie.measurements.emoji = trial.emoji ? trial.emoji : 'null';
              $magpie.measurements.adj = trial.adj;
              $magpie.measurements.trialType = trial.trialType;
              $magpie.measurements.attentionCheck = trial.attentionCheck;
              $magpie.measurements.inferredState = trial.inferredState;
              $magpie.measurements.goalState = 'null';
              $magpie.measurements.goalEmotion = 'null';
              $magpie.measurements.isPassedAttention =
                trial.trialType === 'trial' ||
                trial.attentionCheck === trial.inferredState;
              $magpie.saveAndNextScreen();
            "
          >
            Next
          </button>
        </div>

        <!-- MAIN TRIAL -->

        <!-- v-if="trial.page === 'experience'" -->
        <div v-else-if="trial.chatEnded">
          <p>What do you think of {{ trial.person.name }}'s utterance?</p>

          <strong>
            How do you think {{ trial.person.name }} would have truly liked the
            experience?
          </strong>
          <p id="ratingReminder">
            as if they were giving a genuine rating on a star scale from 1 star
            (not at all) to 5 stars (very much)
          </p>

          <RatingInput
            :count="5"
            left="not at all"
            right="very much"
            :response.sync="trial.inferredState"
          />

          <strong>
            How likely do you think {{ trial.person.name }} wanted to
            communicate how much {{ trial.person.pronoun }} liked the
            {{ trial.context.item }}?
          </strong>
          <RatingInput
            :count="9"
            left="very unlikely"
            right="very likely"
            :response.sync="trial.goalState"
          />

          <strong>
            How likely did {{ trial.person.name }} want to communicate the
            emotion {{ trial.person.pronoun }} felt about the
            {{ trial.context.item }}?
          </strong>
          <RatingInput
            :count="9"
            left="very unlikely"
            right="very likely"
            :response.sync="trial.goalEmotion"
          />

          <button
            v-if="
              trial.inferredState != null &&
              trial.inferredState !== 0 &&
              trial.goalState != null &&
              trial.goalState !== 0 &&
              trial.goalEmotion != null &&
              trial.goalEmotion !== 0
            "
            style="margin-top: 18px"
            @click="
              $magpie.measurements.context = trial.context.item;
              $magpie.measurements.emoji = trial.emoji ? trial.emoji : 'null';
              $magpie.measurements.adj = trial.adj;
              $magpie.measurements.trialType = trial.trialType;
              $magpie.measurements.attentionCheck = trial.attentionCheck;
              $magpie.measurements.inferredState = trial.inferredState;
              $magpie.measurements.goalState = trial.goalState;
              $magpie.measurements.goalEmotion = trial.goalEmotion;
              $magpie.measurements.isPassedAttention =
                trial.trialType === 'trial' ||
                trial.attentionCheck === trial.inferredState;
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
// import { COUNTRIES_LIST } from '@/data/countryList';

const CONTEXTS = [
  { action: 'went to an amusement park', item: 'amusement park', place: 'TODO', placeName: 'TODO' },
  { action: 'tried a pizza', item: 'pizza', place: 'TODO', placeName: 'TODO' },
  { action: 'watched a basketball match', item: 'basketball match', place: 'TODO', placeName: 'TODO' },
  { action: 'tried a croissant', item: 'croissant', place: 'TODO', placeName: 'TODO' },
  { action: 'tried a coffee', item: 'coffee', place: 'café', placeName: 'Rivet' },
];

const STATES = [1, 2, 3, 4, 5];
const GOOD_ADJECTIVES = ['good', 'amazing'];
const NEUTRAL_ADJECTIVES = ['okay'];
const BAD_ADJECTIVES = ['terrible', 'bad'];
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

const GOOD_EMOJIS = [
  'grinning',
  'slightly_smiling_face',
  'smile',
  'relaxed',
  'laughing'
];

const NEUTRAL_EMOJIS = ['neutral_face', 'kissing'];

const BAD_EMOJIS = [
  'pensive',
  'slightly_frowning_face',
  'weary',
  'white_frowning_face',
  'angry'
];

const ALL_EMOJIS = [
  'angry',
  'grinning',
  'kissing',
  'laughing',
  'neutral_face',
  'pensive',
  'relaxed',
  'slightly_frowning_face',
  'slightly_smiling_face',
  'smile',
  'weary',
  'white_frowning_face'
];

const EMOJIS_MAPPING = {
  angry: '😠',
  grinning: '😀',
  kissing: '😗',
  laughing: '😆',
  neutral_face: '😐',
  pensive: '😔',
  relaxed: '☺️',
  slightly_frowning_face: '🙁',
  slightly_smiling_face: '🙂',
  smile: '😊',
  weary: '😩',
  white_frowning_face: '☹️',
  null: ''
};

export default {
  name: 'AppExperiment3a',
  components: { PhoneChat },
  data() {
    return {
      trials: this.makeTrials()
    };
  },

  methods: {
    reply(trial) {
      const emoji = trial.emoji ? ' ' + trial.emoji : '';
      const check =
        trial.trialType === 'attention'
          ? ` For this trial, please select ${trial.attentionCheck} on the scale.`
          : '';
      return `The ${trial.context.item} was ${trial.adj}${emoji}.${check}`;
    },
    makeTrials() {
      // update 20260322
      // Round 1: shuffled list of all 5 adjectives
      const firstList = _.shuffle([...ALL_ADJECTIVES]);

      // Round 2: reshuffle until first item differs from last of round 1
      let secondList = _.shuffle([...ALL_ADJECTIVES]);
      while (secondList[0] === firstList[firstList.length - 1]) {
        secondList = _.shuffle([...ALL_ADJECTIVES]);
      }

      const getSentimentGroup = (adj) => {
        if (GOOD_ADJECTIVES.includes(adj)) return 'good';
        if (NEUTRAL_ADJECTIVES.includes(adj)) return 'neutral';
        if (BAD_ADJECTIVES.includes(adj)) return 'bad';
        throw new Error(`Unknown adjective: ${adj}`);
      };

      const sampleEmojiForAdjective = (adj) => {
        const sentimentGroup = getSentimentGroup(adj);
        if (sentimentGroup === 'good') {
          return _.sample(GOOD_EMOJIS);
        } else if (sentimentGroup === 'neutral') {
          return _.sample(NEUTRAL_EMOJIS);
        } else if (sentimentGroup === 'bad') {
          return _.sample(BAD_EMOJIS);
        }
        throw new Error(`Unknown sentiment group: ${sentimentGroup}`);
      };

      const combinedItems = [
        ...firstList.map((adj) => ({
          adj,
          emoji: sampleEmojiForAdjective(adj)
        })),
        ...secondList.map((adj) => ({
          adj,
          emoji: 'null'
        }))
      ];

      // original

      // Shuffle final 10 items
      const shuffledCombos = _.shuffle(combinedItems);

      const shuffledCombos1 = _.shuffle(shuffledCombos.slice(0, 5));
      let shuffledCombos2 = _.shuffle(shuffledCombos.slice(5));
      while (
        shuffledCombos2[0] === shuffledCombos1[shuffledCombos1.length - 1]
      ) {
        shuffledCombos2 = _.shuffle(shuffledCombos2);
      }

      const finalShuffledCombos = [...shuffledCombos1, ...shuffledCombos2];

      // Use unique persons for the 10 main trials
      const shuffledPersons = _.shuffle(PERSONS).slice(
        0,
        finalShuffledCombos.length
      );

      const nMain = finalShuffledCombos.length;

      const attentionPositions = [
        Math.floor(nMain / 3),
        Math.floor((2 * nMain) / 3)
      ];

      const trials = [];

      for (let i = 0; i < nMain; i++) {
        // attention trial
        if (attentionPositions.includes(i)) {
          trials.push({
            trialType: 'attention',
            attentionCheck: _.sample(STATES),
            person: _.sample(PERSONS),
            context: _.sample(CONTEXTS),
            emoji: EMOJIS_MAPPING[_.sample(ALL_EMOJIS)],
            adj: _.sample(ALL_ADJECTIVES),
            inferredState: 0,
            inferredGoalState: 0,
            inferredGoalVelnceArousal: 0,
            inferredGoalAll: 0,
            storyRead: false,
          chatEnded: false
          });
        }

        // main trial
        trials.push({
          trialType: 'trial',
          attentionCheck: null,
          person: shuffledPersons[i], // unique per main trial
          context: _.sample(CONTEXTS),
          adj: finalShuffledCombos[i].adj,
          emoji: EMOJIS_MAPPING[finalShuffledCombos[i].emoji],
          inferredState: 0,
          inferredGoalState: 0,
          inferredGoalVelnceArousal: 0,
          inferredGoalAll: 0,
          storyRead: false,
          chatEnded: false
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
  font-size: 20px;
}

/* #trial-state {
  font-style: italic;
} */

#instruction {
  font-size: 16px;
}

#trial-emoji {
  font-size: 22px;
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

/* #given {
  font-size: 16px;
} */
</style>
