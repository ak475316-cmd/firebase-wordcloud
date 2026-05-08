import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyARtV_2IwstqtNktg2YWaSX28oud1xH6ig",
  authDomain: "my-teaching-tools-51fb2.firebaseapp.com",
  projectId: "my-teaching-tools-51fb2",
  storageBucket: "my-teaching-tools-51fb2.firebasestorage.app",
  messagingSenderId: "688365182797",
  appId: "1:688365182797:web:baad90ec832d9a69cee104",
};

const app = initializeApp(firebaseConfig);
const { getFirestore } = await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js");
const db = getFirestore(app);
const wordsRef = collection(db, "wordcloud_words");

const form = document.querySelector("#wordForm");
const input = document.querySelector("#wordInput");
const cloud = document.querySelector("#wordCloud");
const wordCount = document.querySelector("#wordCount");
const totalCount = document.querySelector("#totalCount");
const clearButton = document.querySelector("#clearButton");
const statusText = document.querySelector("#statusText");

const colors = ["#2f6f68", "#9d3f34", "#1f4e79", "#7a5b18", "#5d4c86", "#276749", "#b85c38"];
const rotations = ["-7deg", "-4deg", "-2deg", "0deg", "2deg", "4deg", "7deg"];

const normalizeWord = (value) =>
  value
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 24);

const docIdFor = (word) => encodeURIComponent(word.toLowerCase()).replaceAll(".", "%2E");

function renderWords(words) {
  cloud.replaceChildren();

  if (words.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "等待第一個關鍵字";
    cloud.append(empty);
    wordCount.textContent = "0";
    totalCount.textContent = "0";
    return;
  }

  const maxCount = Math.max(...words.map((word) => word.count));
  const total = words.reduce((sum, word) => sum + word.count, 0);

  wordCount.textContent = String(words.length);
  totalCount.textContent = String(total);

  words
    .sort((a, b) => b.count - a.count || a.text.localeCompare(b.text, "zh-Hant"))
    .forEach((word, index) => {
      const weight = word.count / maxCount;
      const item = document.createElement("span");
      item.className = "word";
      item.textContent = word.text;
      item.title = `${word.text}: ${word.count}`;
      item.style.setProperty("--word-size", `${22 + weight * 58}px`);
      item.style.setProperty("--word-color", colors[index % colors.length]);
      item.style.setProperty("--word-rotate", rotations[index % rotations.length]);
      cloud.append(item);
    });
}

onSnapshot(
  wordsRef,
  (snapshot) => {
    const words = snapshot.docs.map((entry) => ({
      id: entry.id,
      text: entry.data().text ?? entry.id,
      count: Number(entry.data().count ?? 1),
    }));

    renderWords(words);
    statusText.textContent = "已連接 Firebase，文字雲即時同步中。";
  },
  (error) => {
    statusText.textContent = `Firebase 讀取失敗：${error.message}`;
  },
);

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const word = normalizeWord(input.value);
  if (!word) return;

  input.value = "";
  input.focus();
  statusText.textContent = "送出中...";

  try {
    await setDoc(
      doc(wordsRef, docIdFor(word)),
      {
        text: word,
        count: increment(1),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    statusText.textContent = "已送出。";
  } catch (error) {
    statusText.textContent = `送出失敗：${error.message}`;
  }
});

clearButton.addEventListener("click", async () => {
  const confirmed = window.confirm("確定要清除目前所有文字嗎？");
  if (!confirmed) return;

  statusText.textContent = "清除中...";
  try {
    const snapshot = await getDocs(wordsRef);
    await Promise.all(snapshot.docs.map((entry) => deleteDoc(entry.ref)));
    statusText.textContent = "已清除文字雲。";
  } catch (error) {
    statusText.textContent = `清除失敗：${error.message}`;
  }
});
