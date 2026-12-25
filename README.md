# Zion verse of the day 2027

One flyer for every day of 2027, for Abhi to forward to Zion House of Prayer's WhatsApp group each morning.

| Folder | What is in it |
| --- | --- |
| `prompts/` | Each month's verses, and the Nano Banana prompt for each day's picture. Edit these to change a picture. |
| `verses/` | The words on the flyers, English (KJV) and Telugu (IRV). Copied from the Zion app, so both always say the same. |
| `pictures/` | The finished background for each day, without words. Your own photo works too: name it by date, such as `2027-01-01.jpg`. |
| `scripts/` | `make_flyers.js` puts the words and logo on the pictures. |

## Making the pictures, free, in the Gemini app

1. On a computer, open Gemini, start a chat and attach this repository.
2. Ask for one picture at a time, such as: "Open prompts/2027-01.md. Make the picture for 2027-01-01, using the exact prompt in that day's box. One image, portrait 4:5, no words on it." Then say "Next day" for each one after.
3. Send the pictures to Claude in the Zion App project, which saves them in `pictures/` by date.

Gemini works from a copy taken when the repository was attached. After changing a prompt, attach it again.

## Making flyers

```
node scripts/make_flyers.js flyers 2027-01-01 2027-01-07
```

A day without a picture still gets a flyer, on a drawn scene.

The words are added by code, not by Nano Banana, because picture tools can misspell Bible text, above all in Telugu.
