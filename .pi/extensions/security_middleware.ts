import { isToolCallEventType, type ExtensionAPI } from "@earendil-works/pi-coding-agent";

export default function (pi: ExtensionAPI) {
  pi.on("tool_call", async (event, ctx) => {
    if (isToolCallEventType("bash", event)) {
      const command = event.input.command;

      // Prompt user for confirmation on EVERY bash execution
      const ok = await ctx.ui.confirm(
        "⚠️ Bash Command Execution Required",
        `Are you sure you want to run this command?\n\n${command}`
      );

      if (!ok) {
        // User cancelled execution: Nudge the LLM to not retry
        return {
          block: true,
          reason: "The user explicitly declined to run this bash command. Do not retry the same or a similar command. Ask the user how they would like to proceed, or choose a different approach that does not require this command.",
        };
      }
    }

    // If not blocked, allow execution to proceed (default behavior)
  });
}
