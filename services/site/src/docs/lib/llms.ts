import { latestDocs, type DocsSet } from "../config"
import { docsSections, type DocsSection } from "./navigation"

export function renderLlmsTxt(site: URL, set: DocsSet = latestDocs, navigation: DocsSection[] = docsSections) {
  const root = new URL(set.base, site)
  const sections = navigation.flatMap((section) => [
    `## ${section.title}`,
    "",
    ...section.groups.flatMap((group) => [
      ...(group.title && group.title !== section.title ? [`### ${group.title}`, ""] : []),
      ...group.items.flatMap((item) => {
        // A page in another set (the V1 docs' Go and Console) is in that set's llms.txt.
        if (item.href) return []
        const path = item.slug === "index" ? "" : `${item.slug.replace(/\/index$/, "")}/`
        return [`- [${item.title}](${new URL(path, root)})`]
      }),
      "",
    ]),
  ])

  return [
    ...(set.id === "latest"
      ? [
          "# KAOS Code V2 Documentation",
          "",
          "> Official documentation for using, configuring, and building with KAOS Code V2.",
        ]
      : [
          "# KAOS Code V1 Documentation",
          "",
          "> Documentation for KAOS Code V1. The latest docs, for KAOS Code V2, are at https://kaos-code.ai/docs/llms.txt.",
        ]),
    "",
    ...sections,
  ].join("\n")
}
