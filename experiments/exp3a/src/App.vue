<!-- experiment 3a: full interpretation, inferred state and inferred goals -->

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
      <!-- <p>You will be asked to make three judgments:</p>
      <ul>
        <li>
          How much the person
          <b>
            truly liked the experience, as if they were giving a genuine rating
            on a scale
          </b>
          from 1 star (not at all) to 5 stars (very much).
        </li>
        <li>
          How likely it is that the person wanted to
          <b>communicate how much they liked it </b>.
        </li>
        <li>
          How likely it is that the person wanted to
          <b>communicate their emotional reaction</b>.
        </li>
        <p>For example, if a person says:</p>
        <p style="font-style: italic">"The book was boring."</p>
        <p>
          The person might be trying to
          <b>report their impression of the quality</b> of the book.
          Alternatively, they might be trying to
          <b>emphasize their emotional feeling</b> about the book.
        </p>
        <p>
          The person
          <b>may have more than one communicative goal </b>at the same
          time.
        </p>
      </ul>

      <p>Click “Next” to begin.</p> -->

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
          suggested one of your {{ trial.context.places }},
          {{ trial.placeName }}.
        </p>
        <button v-if="!trial.storyRead" @click="trial.storyRead = true">
          Continue
        </button>

        <template v-else>
          <p>
            Now you want to know how it went. Click the arrow button to send {{ trial.person.name }} the message.</p>
          <PhoneChat
            :name="trial.person.name"
            :message="'How was ' + trial.placeName + '?'"
            @end="trial.chatEnded = true"
            :replyDelay="500"
            :endDelay="0"
          >
            <template #reply>
              <template v-if="trial.trialType === 'attention'">
                For this trial, please select {{ trial.attentionCheck }} on the scale.
              </template>
              <template v-else>
                The {{ trial.context.item }} was <span class="adj-emoji">{{ trial.adj }}<template v-if="trial.emoji">&nbsp;<img
                  class="chat-emoji"
                  :src="`img/${trial.emoji}.png`"
                /></template></span>
              </template>
            </template>
          </PhoneChat>
        </template>

        <br/><br/>

        <!-- ATTENTION CHECK -->
        <div v-if="trial.chatEnded && trial.trialType === 'attention'">
          <p>
            <b>
              How do you think {{ trial.person.name }} would have truly liked the
              experience?
            </b>
            <span id="ratingReminder">
              as if they were giving a genuine rating on a star scale from 1 star
              (not at all) to 5 stars (very much)
            </span>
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
              $magpie.measurements.placeName = trial.placeName;
              $magpie.measurements.emoji = trial.emoji ? trial.emoji : 'null';
              $magpie.measurements.adj = trial.adj ? trial.adj : 'null';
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
          <!-- <p>What do you think of {{ trial.person.name }}'s utterance?</p> -->
          <div class="question-block">
            <p>
              How much do you think {{ trial.person.name }} <b>truly liked</b> the
              experience?
              <br />
              <span id="ratingReminder">
                (as if they were giving a genuine rating on a star scale from 1 star
                (not at all) to 5 stars (very much))
              </span>
            </p>
            <RatingInput
              :count="5"
              left="not at all"
              right="very much"
              :response.sync="trial.inferredState"
            />
          </div>

          <div class="question-block">
            <p>
              How likely is it that {{ trial.person.name }} wanted to
              communicate <b>how much {{ trial.person.pronoun }} liked</b> the
              {{ trial.context.item }}?
            </p>
            <RatingInput
              :count="9"
              left="very unlikely"
              right="very likely"
              :response.sync="trial.goalState"
            />
          </div>

          <div class="question-block">
            <p>
              How likely is it that {{ trial.person.name }} wanted to
              communicate <b>how {{ trial.person.pronoun }} felt</b> about the
              {{ trial.context.item }}?
            </p>
            <RatingInput
              :count="9"
              left="very unlikely"
              right="very likely"
              :response.sync="trial.goalEmotion"
            />
          </div>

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
              $magpie.measurements.placeName = trial.placeName;
              $magpie.measurements.emoji = trial.emoji ? trial.emoji : 'null';
              $magpie.measurements.adj = trial.adj ? trial.adj : 'null';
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
import DebugTrials from "../../custom_components/DebugTrials.vue";
// import { COUNTRIES_LIST } from '@/data/countryList';

// four place names per context, so that no name repeats within a participant (a
// context appears in at most 2 main trials + 2 attention checks)
const CONTEXTS = [
  {
    action: 'go to an amusement park',
    item: 'amusement park',
    places: 'favourites',
    placeNames: ['Dome Park', 'Fendal Park', 'Holm Park', 'Tarn Park']
  },
  {
    action: 'try a pizza',
    item: 'pizza',
    places: 'favourite pizzerias',
    placeNames: ["Tony's", "Nico's", "Renzo's", "Carlo's"]
  },
  {
    action: 'watch a basketball match',
    item: 'basketball match',
    places: 'favourite arenas',
    placeNames: ['Bexfield', 'Halden', 'Dorvan', 'Ostrel']
  },
  {
    action: 'try a croissant',
    item: 'croissant',
    places: 'favourite bakeries',
    placeNames: ['Pieb', "Marlow's", 'Tilden', "Corben's"]
  },
  {
    action: 'try a coffee',
    item: 'coffee',
    places: 'favourite cafés',
    placeNames: ['Rivet', 'Nook', 'Alder', 'Lumen']
  }
];

const STATES = [1, 2, 3, 4, 5];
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

const sampleEmoji = (adj, exclude) =>
  _.sample(_.difference(EMOJIS_BY_ADJECTIVE[adj], exclude));

export default {
  name: 'AppExperiment3a',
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

      // each context twice: object emojis take their matching context first, the
      // rest is dealt out at random
      const contextPool = _.shuffle([...CONTEXTS, ...CONTEXTS]);
      const itemsWithContext = _.sortBy(items, ({ emoji }) =>
        NEUTRAL_EMOJIS[emoji] ? 0 : 1
      ).map((item) => {
        const match = NEUTRAL_EMOJIS[item.emoji];
        const index = match ? _.findIndex(contextPool, { item: match }) : 0;
        return { ...item, context: contextPool.splice(index, 1)[0] };
      });

      // random order, but never the same adjective or context in two consecutive
      // main trials
      let order;
      do {
        order = _.shuffle(itemsWithContext);
      } while (
        order.some(
          ({ adj, context }, i) =>
            i > 0 &&
            (adj === order[i - 1].adj || context === order[i - 1].context)
        )
      );

      const makeTrial = (trialType, { adj, emoji, context }, person) => ({
        trialType,
        attentionCheck: trialType === 'attention' ? _.sample(STATES) : null,
        person,
        context,
        adj,
        emoji,
        inferredState: 0,
        goalState: 0,
        goalEmotion: 0,
        storyRead: false,
        chatEnded: false
      });

      // unique person per main trial
      const persons = _.sampleSize(PERSONS, order.length);
      const trials = order.map((item, i) => makeTrial('trial', item, persons[i]));

      // insert attention checks after 1/3 and 2/3 of the main trials (last one
      // first, so that the earlier position doesn't shift)
      [2 / 3, 1 / 3].forEach((fraction) => {
        const position = Math.floor(order.length * fraction);
        // the instruction replaces the message, so no adjective or emoji; the
        // context differs from the trials before and after
        const neighbours = [order[position - 1].context, order[position].context];
        const item = {
          adj: null,
          emoji: null,
          context: _.sample(_.difference(CONTEXTS, neighbours))
        };
        trials.splice(position, 0, makeTrial('attention', item, _.sample(PERSONS)));
      });

      // a different place name each time a context comes up
      const placeNames = CONTEXTS.map((c) => _.shuffle(c.placeNames));
      return trials.map((trial) => ({
        ...trial,
        placeName: placeNames[CONTEXTS.indexOf(trial.context)].pop()
      }));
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
