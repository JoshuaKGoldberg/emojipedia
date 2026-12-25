// 👋 Hi! This is an optional config file for create-typescript-app (CTA).
// Repos created with CTA or its underlying framework Bingo don't use one by default.
// A CTA config file allows automatic updates to the repo that preserve customizations.
// For more information, see Bingo's docs:
//   https://www.create.bingo/execution#transition-mode
// Eventually these values should be inferable, making this config file unnecessary:
//   https://github.com/JoshuaKGoldberg/bingo/issues/128
import {
	blockDevelopmentDocs,
	blockGitHubActionsCI,
	blockReleaseIt,
	createConfig,
} from "create-typescript-app";

export default createConfig({
	refinements: {
		extensions: [
			blockDevelopmentDocs({
				sections: {
					Building: {
						innerSections: [
							{
								contents: `The \`dist/data\` directory, including \`dist/data/index.mjs\` and its sibling \`*.json\` files, is populated by the script at \`src/buildData.ts\`.
Run it after \`pnpm build\` to use this repository's \`rebuildDirectory\` API with:

\`\`\`shell
pnpm build:data
\`\`\`

Each emoji will be turned into a \`dist/data/*.json\` with its slug as the name.
For example, 💖 is stored in \`dist/data/sparkling-heart.json\`.
`,
								heading: "Building Data",
							},
						],
					},
				},
			}),
			blockGitHubActionsCI({
				jobs: [
					{
						name: "Build Data",
						steps: [
							{ run: "pnpm build:data" },
							{ run: "node ./dist/data/index.mjs" },
						],
					},
				],
			}),
			blockReleaseIt({
				builders: [
					{
						order: 1,
						run: "pnpm build:data",
					},
				],
			}),
		],
	},
});
