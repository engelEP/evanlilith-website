export const CONFIRM_FLAG = "--yes";

/** Stops a command that would work on another computer unless told so. */
export function assertConfirmed(isLocal: boolean, argv: readonly string[]) {
  if (!isLocal && !argv.includes(CONFIRM_FLAG)) {
    throw new Error(
      `This is not on this computer. Add ${CONFIRM_FLAG} to continue.`,
    );
  }
}
