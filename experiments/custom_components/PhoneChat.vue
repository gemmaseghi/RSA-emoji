<!--
Parameters:
  'name' - name of the recipient shown at the top of the screen;
  'message' - the message already typed in the input field, sent when the send button is pressed;
  'reply' - the recipient's reply;
  'replyDelay' - milliseconds between sending the message and the reply appearing;
  'endDelay' - milliseconds between the reply appearing and the 'end' event;

Example usage:
  <PhoneChat
    name="Sarah"
    message="Want to grab coffee later?"
    reply="Sure, 4pm?"
    :replyDelay="1500"
    :endDelay="2000"
    @end="$magpie.nextScreen()"
  />
-->


<script setup>
import { ref, onUnmounted } from "vue"

const props = defineProps({
  name: {
    type: String
  },
  message: {
    type: String
  },
  reply: {
    type: String
  },
  replyDelay: {
    type: Number,
    default: 1500,
  },
  endDelay: {
    type: Number,
    default: 2000,
  }
})

const emit = defineEmits(["sent", "replied", "end"])

const sent = ref(false)
const replied = ref(false)
let timer = null

const rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"]

function send() {
  if (sent.value) return
  sent.value = true
  emit("sent")
  timer = setTimeout(() => {
    replied.value = true
    emit("replied")
    timer = setTimeout(() => emit("end"), props.endDelay)
  }, props.replyDelay)
}

onUnmounted(() => clearTimeout(timer))

</script>

<template>
<div class="phone">
        <div class="name">{{ name }}</div>

        <div class="messages">
          <div v-if="sent" class="msg me">{{ message }}</div>
          <div v-if="replied" class="msg them"><slot name="reply">{{ reply }}</slot></div>
        </div>

        <div class="input-bar">
          <div class="input">{{ sent ? "" : message }}</div>
          <button
            class="send"
            :disabled="sent"
            @click="send"
            aria-label="Send"
          >⬆︎︎</button>
        </div>

        <div v-if="!sent" class="keyboard">
          <div v-for="row in rows" :key="row" class="row">
            <span v-for="k in row" :key="k" class="key">{{ k }}</span>
          </div>
          <div class="row">
            <span class="key space">space</span>
          </div>
        </div>
      </div>
</template>

<style scoped>
.phone {
  width: 260px;
  aspect-ratio: 9 / 18;
  border: 10px solid #1c1c1e;
  border-radius: 40px;
  background: #fff;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  font-family: system-ui, -apple-system, sans-serif;
  box-sizing: border-box;
  justify-self: center;
  margin: 0 auto;
}

.phone::before {
  content: "";
  position: absolute;
  top: 8px;
  left: 50%;
  translate: -50% 0;
  width: 80px;
  height: 22px;
  background: #1c1c1e;
  border-radius: 999px;
}

.name {
  padding: 40px 12px 5px;
  text-align: center;
  font-weight: 600;
  font-size: 20px;
  background: #e8e8e9;
  border-bottom: 1px solid #98989a;
}

.messages {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px;
  font-size: 18px;
  background: #a4a4a6;
}

.msg {
  max-width: 85%;
  padding: 8px 12px;
  border-radius: 18px;
  line-height: 1.3;
  text-align: left;
  position: relative;
}

/* speech bubble tail */
.msg::after {
  content: "";
  position: absolute;
  bottom: 0;
  width: 16px;
  height: 16px;
  background: inherit;
}

.them::after {
  left: -6px;
  clip-path: polygon(100% 0, 100% 100%, 0 100%);
}

.me::after {
  right: -6px;
  clip-path: polygon(0 0, 100% 100%, 0 100%);
}

.them {
  align-self: flex-start;
  background: #fff;
  color: #000;
}

.me {
  align-self: flex-end;
  background: #f7e768;
  color: black;
}

.input-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
  padding: 10px 8px;
  background: #e8e8e9;
  border-top: 1px solid #98989a;
}

.input {
  flex: 1;
  min-height: 24px;
  padding: 3px 10px;
  background: #fff;
  border: 1px solid #98989a;
  border-radius: 12px;
  font-size: 18px;
  line-height: 1.3;
  box-sizing: border-box;
  text-align: left;
}

.send {
  width: 24px;
  height: 24px;
  min-width: 0;
  min-height: 0;
  margin: 0;
  padding: 0;
  line-height: 1;
  box-sizing: border-box;
  flex-shrink: 0;
  border: none;
  border-radius: 50%;
  background: #f7e768;
  color: black;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}

.send:disabled {
  background: #c6c6c8;
  cursor: default;
}

.keyboard {
  background: #d1d3d9;
  padding: 6px 3px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.row {
  display: flex;
  justify-content: center;
  gap: 3px;
}

.key {
  width: 22px;
  height: 30px;
  display: grid;
  place-items: center;
  background: #fff;
  border-radius: 4px;
  font-size: 15px;
  color: #000;
  user-select: none;
}

.key.space {
  width: 130px;
  font-size: 11px;
  color: #555;
}
</style>
