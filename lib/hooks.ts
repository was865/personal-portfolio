'use client'

import { useEffect } from "react";
import { useInView } from "react-intersection-observer";
import { SectionName } from '@/context/action-section-context'
import { useActiveSectionContext } from '@/context/action-section-context';

/**
 * 画面の中ほどを横切っているセクションを「いま見ている場所」としてヘッダーに伝える。
 *
 * 「セクションの何割が見えたか」では測らない。スマホでは 1 つのセクションが
 * 画面より縦に長く、75% が同時に見えることは無いので、ナビが切り替わらなかった。
 */
export function useSectionInView(sectionName: SectionName) {
    const { ref, inView } = useInView({
        rootMargin: "-40% 0px -55% 0px",
    });

    const { setActiveSection, timeOfLastClick } = useActiveSectionContext();
    useEffect(() => {
        if (inView && Date.now() - timeOfLastClick > 1000) {
            setActiveSection(sectionName);
        }
    }, [inView, setActiveSection, timeOfLastClick, sectionName]);

    return {
        ref,
    };
}
