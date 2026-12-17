# State of Mobile Development 2027

The website for the State of Mobile Development 2027 survey, built with [Astro](https://astro.build) and hosted on Firebase Hosting.

## Contributing

Contributions are welcome! All the survey questions live in [`src/survey/questions.ts`](src/survey/questions.ts). To suggest a new question, reword one or add answer options, open a pull request that edits that file, or open an issue if you would rather discuss it first. Run `npm run dev` to see your change in the survey locally.

## Development

```sh
npm install
npm run dev       # start the dev server
npm run build     # build the static site into dist/
npm run preview   # serve the built site locally
```

## Layout

- `src/survey/questions.ts`: the survey sections and questions.
- `src/pages/index.astro`: the introduction page.
- `src/pages/[section].astro`: one page per survey section.
- `src/scripts/survey.ts`: client-side logic (draft saved in localStorage, conditional questions, submission).
- `src/components/`, `src/styles/`: layout, design-system components and tokens. The `/brand` page shows the icon and colour tokens.

## Configuration

Answers are POSTed as JSON to `PUBLIC_SURVEY_ENDPOINT`. Without it, the survey runs in preview mode and shows the payload on the last page instead of sending it.

## Deployment

Pushes to `main` deploy to Firebase Hosting through GitHub Actions; pull requests get a preview channel. To deploy by hand: `npm run deploy`.

## With the help of

### Mobile Makers

<a href="https://mobilemakers.fr"><img src="public/sponsors/mobilemakers.svg" alt="Mobile Makers" width="64" height="64"></a>

Mobile Makers is the event for Android and Flutter fans, April 30th in Paris.


## License

[MIT](LICENSE)
