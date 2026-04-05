import chalk from "chalk";

export async function printBanner(version: string): Promise<void> {
  const b = chalk.hex("#003087");
  const lb = chalk.hex("#009cde");
  const dim = chalk.dim;

  // PayPal PP mark: both letters share the same vertical grid (reads complete in short previews)
  const icon = [
    b("  ____  ") + lb("   ____  "),
    b(" |  _ \\ ") + " " + lb("|  _ \\ "),
    b(" | |_) |") + " " + lb("| |_) |"),
    b(" |  __/ ") + " " + lb("|  __/ "),
    b(" | |    ") + " " + lb("| |    "),
    b(" |_|    ") + " " + lb("|_|    "),
  ].join("\n");

  // PAYPAL text (compact 5-line font)
  const text = [
    b(" ____  ") + lb("  _   ") + b("\\   /") + lb(" ____  ") + b("  _   ") + lb(" _    "),
    b("|  _ \\ ") + lb(" / \\  ") + b(" \\ / ") + lb("|  _ \\ ") + b(" / \\  ") + lb("| |   "),
    b("| |_) |") + lb("/ _ \\ ") + b("  Y  ") + lb("| |_) |") + b("/ _ \\ ") + lb("| |   "),
    b("|  __/ ") + lb("/ ___ \\") + b("  |  ") + lb("|  __/ ") + b("/ ___ \\") + lb("| |__ "),
    b("|_|    ") + lb("/_/ \\_\\") + b("  |  ") + lb("|_|    ") + b("/_/ \\_\\") + lb("|____|"),
  ].join("\n");

  // Plain first line so collapsed tool output (chat UIs) still shows a clear status, not only ASCII fragments
  console.log();
  console.log(`PayPal CLI v${version} — merchant terminal. Logo below; use: paypal-cli --help`);
  console.log();
  console.log(icon);
  console.log();
  console.log(text);
  console.log();
  console.log(
    `  ${dim(`v${version}`)}  ·  ${dim("Manage your PayPal merchant account from the terminal")}`
  );
  console.log();
}
