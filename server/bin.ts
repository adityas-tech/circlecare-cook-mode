export function commandEnv(): NodeJS.ProcessEnv {
  const prefix = ["/opt/homebrew/bin", "/usr/local/bin"].join(":");
  return { ...process.env, PATH: `${prefix}:${process.env.PATH ?? ""}` };
}
