import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import Trivia from "../pages/Trivia";
import { ThemeProvider } from "../contexts/ThemeContext";
import { ToastProvider } from "../contexts/ToastContext";

afterEach(() => cleanup());

it("places the streak sync note after the answer lock", async () => {
  localStorage.clear();
  const { hook } = memoryLocation({ path: "/trivia", static: true });
  render(
    <ThemeProvider>
      <ToastProvider>
        <Router hook={hook}>
          <Trivia />
        </Router>
      </ToastProvider>
    </ThemeProvider>,
  );
  const lock = await screen.findByText("One answer. It locks for this question.");
  const note = screen.getByTestId("trivia-sync-status");
  expect(lock.compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(screen.getByTestId("trivia-streak")).not.toContainElement(note);
});
