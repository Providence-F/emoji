import { build, buildOf } from "./builds";
import { group, isPeople } from "./people";
import { DEER, isChristmas, isSnow, sleigh } from "./sleigh";

/*
 * What several of one emoji become. Using real emoji progression cleanly so no external PNG assets are required.
 */
const NAMES: Record<string, string> = {};
const MOST = 7, file = (name: string, count: number) => `/media/emoji/${name}-${Math.min(count, MOST)}.png`;
export const PICTURES = Object.values(NAMES).flatMap(name => Array.from({ length: MOST - 1 }, (_, i) => file(name, i + 2)));
const FAMILIES: Record<string, [two: string, three: string, four: string, five: string]> = {
  "😂": ["🤣", "😭", "🫠", "💀"],
  "🤣": ["😭", "🫠", "💀", "🪦"],
  "❤": ["💕", "💖", "💘", "❤️‍🔥"],
  "😭": ["💧", "🌧️", "🌊", "🏝️"],
  "🔥": ["🌶️", "🧨", "💥", "🌋"],
  "👍": ["👏", "💪", "🏆", "🐐"],
  "😍": ["🥰", "💘", "💍", "💒"],
  "😡": ["🤬", "👿", "👹", "🌋"],
  "💀": ["☠️", "⚰️", "🪦", "👻"],
  "🎉": ["🎊", "🥳", "🪩", "🎆"],
};
export const plain = (emoji: string) => emoji.replace(/\uFE0F/g, "");
const known = new RegExp("^\\p{RGI_Emoji}$", "v");
export const joins = (text: string) => plain(text) in FAMILIES || known.test(text);

export const kindOf = (emoji: string) => isPeople(emoji) ? "people" : isChristmas(emoji) ? "christmas" : buildOf(emoji) ?? plain(emoji);
export const TURNED = "🦌", turns = (emoji: string) => plain(emoji) === TURNED;
export interface Look { emoji: string; picture?: string; drawing?: string; wide?: number; tall?: number; places?: (number | null)[]; seat?: number }

export function becomes(members: string[]): Look {
  const [emoji] = members, count = members.length, name = NAMES[plain(emoji)];
  if (count < 2) return turns(emoji) ? { emoji, drawing: DEER } : { emoji };
  if (isPeople(emoji)) return { emoji: members.join(""), ...group(members) };
  if (isChristmas(emoji) && !members.every(isSnow)) return { emoji: members.join(""), tall: 1.3, ...sleigh(members) };
  if (buildOf(emoji)) return { emoji: members.join(""), ...build(members), ...(buildOf(emoji) === "flowers" ? { tall: 1.3 } : {}) };
  return { emoji: FAMILIES[plain(emoji)]?.[Math.min(count, 5) - 2] ?? emoji, picture: name && file(name, count) };
}
