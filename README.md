# Zion verse of the day 2027

One flyer for every day of 2027, for Abhi to forward to Zion House of Prayer's WhatsApp group each morning.

| Folder | What is in it |
| --- | --- |
| `prompts/` | Each month's verses, and the Nano Banana prompt for each day's picture. Edit these to change a picture. |
| `verses/` | The words on the flyers, English (KJV) and Telugu (IRV). Copied from the Zion app, so both always say the same. |
| `pictures/` | The finished background for each day, without words. Your own photo works too: name it by date, such as `2027-01-01.jpg`. |
| `scripts/` | `make_pictures.js` asks Nano Banana 3 for the pictures. `make_flyers.js` puts the words and logo on them. |

## Making flyers

```
NODE_USE_ENV_PROXY=1 node scripts/make_pictures.js 2027-01-01 2027-01-07
node scripts/make_flyers.js flyers 2027-01-01 2027-01-07
```

The first command needs a paid Gemini API key and costs about US$0.05 a picture. A day without a picture still gets a flyer, on a drawn scene.

Never put the key in this repository. In Claude it is a network secret for `generativelanguage.googleapis.com`, sent as the header `x-goog-api-key`.

The words are added by code, not by Nano Banana, because picture tools can misspell Bible text, above all in Telugu.
