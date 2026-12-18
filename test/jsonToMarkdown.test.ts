import { jsonToMarkdownSerializer } from "../src/jsonToMarkdown"
import expectedMarkdown from "./expectedMarkdown"

describe("Testing json to markdown conversion", () => {
    for (const testCase of [...expectedMarkdown]) {
        it(testCase.title, () => {
            let jsonValue = testCase.json
            let markdownValue = jsonToMarkdownSerializer(jsonValue[0])
            expect(markdownValue).toEqual(testCase.markdown)
        })
    }
})
describe("Markdown output for tables and images", () => {
    const p = (...children: any[]) => ({ type: "p", attrs: {}, uid: "p", children })
    const cell = (type: string, text: string) => ({ type, attrs: {}, uid: "c", children: [p({ text })] })
    const row = (...cells: any[]) => ({ type: "tr", attrs: {}, uid: "r", children: cells })
    const doc = (...children: any[]) => ({ type: "doc", attrs: {}, uid: "u", children })

    it("adds the delimiter row after a table head", () => {
        const json = doc({
            type: "table",
            attrs: { rows: 2, cols: 2 },
            uid: "t",
            children: [
                { type: "thead", attrs: {}, uid: "h", children: [row(cell("th", "H1"), cell("th", "H2"))] },
                { type: "tbody", attrs: {}, uid: "b", children: [row(cell("td", "a"), cell("td", "b"))] },
            ],
        })
        expect(jsonToMarkdownSerializer(json)).toEqual("|  H1 | H2 |\n| ----- | ----- |\n|  a | b |\n")
    })

    it("keeps image alt text and URL on one line", () => {
        const json = doc({ type: "img", attrs: { url: "https://example.com/logo.png", alt: "Logo" }, uid: "i", children: [{ text: "" }] })
        expect(jsonToMarkdownSerializer(json)).toEqual("\n    \n![Logo](https://example.com/logo.png)")
    })

    it("keeps an asset reference shown as an image on one line", () => {
        const json = doc({
            type: "reference",
            attrs: { "display-type": "display", "asset-name": "logo.png", "asset-link": "https://example.com/logo.png", type: "asset" },
            uid: "r",
            children: [{ text: "" }],
        })
        expect(jsonToMarkdownSerializer(json)).toEqual("\n      \n![logo.png](https://example.com/logo.png)")
    })
})
