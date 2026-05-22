import type { ReactNode, SVGProps } from "react";

type SvgProps = SVGProps<SVGSVGElement> & {
  children?: ReactNode;
};

export default function Svg({
  children,
  ...props
}: SvgProps): React.JSX.Element {
  return <svg {...props}>{children}</svg>;
}
