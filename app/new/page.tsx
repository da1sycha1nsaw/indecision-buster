"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewDecision() {
  const [question, setQuestion] = useState("");
  const router = useRouter();

  function handleCreate() {
    const formatted = question.replaceAll(" ", "-");
    router.push("/decision/" + formatted);
  }

  return (
    <main style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>Create a Decision</h1>

      <p>What decision are you trying to make?</p>

      <input
        placeholder="Enter your decision question"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />

      <br /><br />

      <button onClick={handleCreate}>Create Decision</button>
    </main>
  );
}