import { electoralRepo } from "@/lib/electoral-repo";
import type { ElectionCategory } from "@votetrace/shared";
import { CandidatesView } from "@/components/candidates-view";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "2027 Nigeria Election Candidates (INEC Lists)",
  description:
    "Browse official INEC-published 2027 Presidential, Governorship, Senatorial, House of Reps, and State Assembly candidacies with full versioned substitution history.",
  path: "/candidates",
  keywords: [
    "2027 Nigeria presidential candidates list INEC",
    "2027 governorship senatorial house of reps candidates Nigeria",
    "INEC final list of candidates 2027",
  ],
});

export default async function CandidatesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: ElectionCategory; history?: string }>;
}) {
  const sp = await searchParams;
  const activeCategory = sp.category;
  const includeHistory = sp.history === "true";

  const [elections, candidacies] = await Promise.all([
    electoralRepo.getElectionsLive({ category: activeCategory }),
    electoralRepo.getCandidaciesLive({
      category: activeCategory,
      includeHistory,
    }),
  ]);
  const partiesByElection =
    await electoralRepo.getParticipatingPartiesByElectionIdsLive(
      elections.map((e) => e.id)
    );

  return (
    <CandidatesView
      elections={elections}
      candidacies={candidacies}
      partiesByElection={partiesByElection}
      activeCategory={activeCategory}
      includeHistory={includeHistory}
    />
  );
}
