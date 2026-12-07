import { Link } from "@tanstack/react-router";
import { useFamilySpace } from "@/hooks/use-family-space";

/** The pages of the app. Each exists once for the first family and once under /f/<slug>. */
export type AppPage =
  | "home"
  | "voix"
  | "tableau"
  | "voix-tab"
  | "mots"
  | "famille"
  | "inviter"
  | "activite";

type Props = {
  page: AppPage;
  /** Home only: the category to open. */
  c?: string | undefined;
  hash?: string;
  className?: string;
  children?: React.ReactNode;
  onClick?: () => void;
  "aria-label"?: string;
  "data-tone"?: string;
};

/** A link to a page of the family whose app is on screen. */
export function AppLink({ page, c, ...rest }: Props) {
  const { slug } = useFamilySpace();
  const search = c ? { c } : {};
  if (!slug) {
    switch (page) {
      case "home":
        return <Link to="/" search={search} {...rest} />;
      case "voix":
        return <Link to="/voix" {...rest} />;
      case "tableau":
        return <Link to="/voix/tableau" {...rest} />;
      case "voix-tab":
        return <Link to="/voix/voix" {...rest} />;
      case "mots":
        return <Link to="/voix/mots" {...rest} />;
      case "famille":
        return <Link to="/voix/famille" {...rest} />;
      case "inviter":
        return <Link to="/voix/inviter" {...rest} />;
      case "activite":
        return <Link to="/voix/activite" {...rest} />;
    }
  }
  const params = { slug };
  switch (page) {
    case "home":
      return <Link to="/f/$slug" params={params} search={search} {...rest} />;
    case "voix":
      return <Link to="/f/$slug/voix" params={params} {...rest} />;
    case "tableau":
      return <Link to="/f/$slug/voix/tableau" params={params} {...rest} />;
    case "voix-tab":
      return <Link to="/f/$slug/voix/voix" params={params} {...rest} />;
    case "mots":
      return <Link to="/f/$slug/voix/mots" params={params} {...rest} />;
    case "famille":
      return <Link to="/f/$slug/voix/famille" params={params} {...rest} />;
    case "inviter":
      return <Link to="/f/$slug/voix/inviter" params={params} {...rest} />;
    case "activite":
      return <Link to="/f/$slug/voix/activite" params={params} {...rest} />;
  }
}
