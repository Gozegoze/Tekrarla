import { useMemo } from "react";
import {
  Outlet,
  createFileRoute,
  notFound,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { FamilySpaceContext } from "@/hooks/use-family-space";
import { getFamilyInfo } from "@/lib/families.functions";
import { APP_NAME, SLUG_PATTERN, type FamilySpace } from "@/lib/family-space";

// Every page of a family other than the first lives under /f/<slug>. The slug says which
// family; the pages are the same components as /, /voix and /enregistrer.
export const Route = createFileRoute("/f/$slug")({
  loader: async ({ params }) => {
    if (!SLUG_PATTERN.test(params.slug)) throw notFound();
    const info = await getFamilyInfo({ data: { family: params.slug } });
    if (!info) throw notFound();
    return info;
  },
  head: ({ loaderData }) => {
    const name = loaderData ? APP_NAME[loaderData.learnLang] : "Tekrarla !";
    const description =
      loaderData?.learnLang === "fr"
        ? "Resme dokun, Fransızca kelimeyi dinle, tekrarla. Küçükler için sesli resimli sözlük."
        : "Touche une image, écoute le mot en turc, répète. Un imagier sonore pour les tout-petits.";
    return {
      meta: [
        { title: name },
        { name: "description", content: description },
        { property: "og:title", content: name },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        // A family's address is only shared by its parent.
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: FamilyLayout,
  notFoundComponent: Missing,
  errorComponent: Failed,
});

function FamilyLayout() {
  const { slug } = Route.useParams();
  const { learnLang } = Route.useLoaderData();
  const space = useMemo<FamilySpace>(() => ({ slug, learnLang }), [slug, learnLang]);
  return (
    <FamilySpaceContext.Provider value={space}>
      <Outlet />
    </FamilySpaceContext.Provider>
  );
}

function Missing() {
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-5 text-center text-foreground">
      <div>
        <h1 className="text-3xl leading-tight font-extrabold">Bu bağlantı çalışmıyor.</h1>
        <p className="mt-2 text-3xl leading-tight font-extrabold" lang="fr">
          Ce lien ne fonctionne pas.
        </p>
      </div>
    </main>
  );
}

function Failed({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-5 text-center text-foreground">
      <div>
        <h1 className="text-3xl leading-tight font-extrabold">Bir sorun oldu. / Un problème est survenu.</h1>
        <button
          type="button"
          className="big-button big-button-accent mt-5"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          Tekrar dene / Réessayer
        </button>
      </div>
    </main>
  );
}
