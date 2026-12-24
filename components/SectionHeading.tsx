import ScrollFloat from "@/components/reactbits/ScrollFloat";

type SectionHeadingProps = {
  children: string;
};

export default function SectionHeading({ children }: SectionHeadingProps) {

  return (
    <ScrollFloat
      animationDuration={1}
      ease='back.inOut(2)'
      // 画面の下端から入って 1/5 上がるまでに読める状態にする。
      // 遅いと、速くスクロールしたときに見出しの場所が空白に見える。
      scrollStart='top bottom'
      scrollEnd='bottom bottom-=20%'
      stagger={0.03}
      containerClassName="text-3xl font-medium capitalize mb-8 text-center"
    >
      {children}
    </ScrollFloat>
  );
}