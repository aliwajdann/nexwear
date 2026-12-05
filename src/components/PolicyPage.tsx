// components/PolicyPage.tsx
// One layout for every policy page. Headings and body text inherit the
// global.css type scale, so nothing here sets font sizes on h1/h2/p.
//
// Assumed Tailwind v4 theme names from global.css: bg-background,
// text-brand, border-champagne. If yours are named differently,
// change them in this file only.

export type PolicyBlock =
    | string
    | { list: string[] }
    | { steps: string[] }
    | { table: { head: string[]; rows: string[][] } }
    | { note: string };

export type PolicySection = {
    id: string;
    heading: string;
    blocks: PolicyBlock[];
};

type PolicyPageProps = {
    title: string;
    intro: string;
    updated: string;
    sections: PolicySection[];
};

function Block({ block }: { block: PolicyBlock }) {
    if (typeof block === "string") {
        return <p className="text-black/75">{block}</p>;
    }

    if ("list" in block) {
        return (
            <ul className="list-disc space-y-2 pl-5 text-black/75 marker:text-champagne">
                {block.list.map((item) => (
                    <li key={item}>{item}</li>
                ))}
            </ul>
        );
    }

    if ("steps" in block) {
        return (
            <ol className="list-decimal space-y-2 pl-5 text-black/75 marker:text-champagne">
                {block.steps.map((step) => (
                    <li key={step}>{step}</li>
                ))}
            </ol>
        );
    }

    if ("table" in block) {
        const { head, rows } = block.table;
        return (
            <div className="overflow-x-auto rounded-md border border-black/10">
                <table className="w-full min-w-[28rem] text-left text-sm">
                    <thead className="bg-black/[0.03]">
                        <tr>
                            {head.map((h) => (
                                <th key={h} className="px-4 py-3 font-medium">
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10 text-black/75">
                        {rows.map((row) => (
                            <tr key={row[0]}>
                                {row.map((cell) => (
                                    <td key={cell} className="px-4 py-3">
                                        {cell}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    }

    return (
        <p className="border-l-2 border-champagne bg-black/[0.03] px-4 py-3 text-sm text-black/75">
            {block.note}
        </p>
    );
}

export default function PolicyPage({
    title,
    intro,
    updated,
    sections,
}: PolicyPageProps) {
    return (
        <main className="bg-background mt-24 md:mt-30">
            {/* Top padding clears the fixed header. Adjust pt-* to match its height. */}
            <div className="mx-auto w-full max-w-6xl px-5 pb-16 pt-28 md:px-8 md:pb-24 md:pt-36">
                <header className="max-w-3xl border-b border-black/10 pb-8 md:pb-10">
                    <h1 className="text-3xl! md:text-4xl!">{title}</h1>
                    <p className="mt-4 text-black/75">{intro}</p>
                    <p className="mt-4 text-sm text-black/50">Last updated {updated}</p>
                </header>

                <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16">
                    {/* Section links, desktop only */}
                    <nav
                        aria-label="On this page"
                        className="hidden lg:sticky lg:top-28 lg:block lg:self-start"
                    >
                        <p className="mb-3 text-sm font-medium">On this page</p>
                        <ul className="space-y-2 text-sm text-black/65">
                            {sections.map((s) => (
                                <li key={s.id}>
                                    <a
                                        href={`#${s.id}`}
                                        className="transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                                    >
                                        {s.heading}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <article className="min-w-0 max-w-3xl space-y-10">
                        {sections.map((s) => (
                            <section key={s.id} id={s.id} className="scroll-mt-28 space-y-4">
                                <h2 className="text-xl! md:text-2xl!">{s.heading}</h2>
                                {s.blocks.map((block, i) => (
                                    <Block key={i} block={block} />
                                ))}
                            </section>
                        ))}
                    </article>
                </div>
            </div>
        </main>
    );
}