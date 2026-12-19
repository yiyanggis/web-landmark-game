import { expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LevelNav } from "web-map-ui/game";
import { levels } from "../src/constants/gameData";

test("selecting the second standard level sends its index", async () => {
  const select = vi.fn();
  render(<LevelNav levels={levels} index={0} onSelect={select} />);
  await userEvent.setup().selectOptions(screen.getAllByRole("combobox")[0], levels[1].id);
  expect(select).toHaveBeenCalledWith(1);
});
