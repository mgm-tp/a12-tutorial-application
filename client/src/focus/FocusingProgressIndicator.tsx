/*
 * SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
 *
 * Copyright (c) 2012-2026 mgm technology partners GmbH
 *
 * Dual License
 * ------------
 * This source file is part of the mgm A12 Platform and available under
 * a choice of two different licenses:
 *
 * 1. Open-Source License - EUPL v1.2
 *    You may redistribute and/or modify this file under the terms of the
 *    European Union Public License, version 1.2 - see https://eupl.eu/.
 *
 * 2. Commercial License
 *    Alternatively, you may obtain a commercial license from
 *    mgm technology partners GmbH, that permits use of this software
 *    under different terms (including support and maintenance services).
 *
 *    Please contact a12-license@mgm-tp.com for more information.
 *
 * You must select and comply with exactly one of the above license options.
 *
 * Warranty Disclaimer (applies to either option)
 * ----------------------------------------------
 * THIS SOFTWARE IS PROVIDED "AS IS" AND WITHOUT WARRANTY OF ANY KIND,
 * WHETHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
 * OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 * NON-INFRINGEMENT, EXCEPT WHERE SUCH DISCLAIMERS ARE HELD TO BE
 * LEGALLY INVALID. SEE THE RESPECTIVE LICENSE TEXT FOR DETAILS.
 */

import { type ReactElement, useContext, useEffect, useMemo, useRef } from "react";
import { useSelector } from "react-redux";

import { ActivitySelectors, ClientWidgetMapContext, type View, ViewViews } from "@com.mgmtp.a12.client/client-core";
import { DataRoles, ProgressIndicator, type ProgressIndicatorProps } from "@com.mgmtp.a12.widgets/widgets-core";

const fullSize = { height: "100%", width: "100%" };

/**
 * The progress indicator appears only if loading takes longer, so fast loading does not move the focus.
 */
const OPENING_DELAY = 500;

/**
 * A progress indicator that takes the focus while the view loads its data, so that screen readers announce it,
 * and hands the focus over to the content of the view when the data has been loaded.
 */
export function FocusingProgressIndicator({
    activityId,
    children
}: View.ProgressComponentProvider.PropsType): ReactElement {
    // busy: the activity is loading or saving; loadingState: only the loading of the data
    const busy = useSelector(ActivitySelectors.busy(activityId));
    const loadingState = useSelector(ActivitySelectors.loadingStateById(activityId));
    const loading = loadingState === "loading";

    const contentRef = useRef<HTMLDivElement>(null);
    const previousLoadingState = useRef(loadingState);

    useEffect(() => {
        if (previousLoadingState.current === "loading" && loadingState === "loaded" && contentRef.current !== null) {
            focusContent(contentRef.current);
        }
        previousLoadingState.current = loadingState;
    }, [loadingState]);

    // Only the indicator shown while loading takes the focus, not the one shown while saving.
    const widgets = useContext(ClientWidgetMapContext);
    const widgetsWhileLoading = useMemo(
        () => (loading ? { ...widgets, ProgressIndicator: FocusOnOpenProgressIndicator } : widgets),
        [widgets, loading]
    );

    return (
        <ClientWidgetMapContext.Provider value={widgetsWhileLoading}>
            <ViewViews.ProgressIndicator style={fullSize} delay={OPENING_DELAY} progress={busy ? "loading" : "none"}>
                <div ref={contentRef} style={fullSize}>
                    {children}
                </div>
            </ViewViews.ProgressIndicator>
        </ClientWidgetMapContext.Provider>
    );
}

function FocusOnOpenProgressIndicator(props: ProgressIndicatorProps): ReactElement {
    return <ProgressIndicator {...props} focusOnOpen />;
}

/**
 * Focuses the first content box of the view, or the first element that the Tab key reaches.
 * If an element in it already has the focus, for example a message or the initially focused field of the form,
 * it keeps the focus.
 */
function focusContent(content: HTMLElement): void {
    const target =
        content.querySelector<HTMLElement>(`[data-role='${DataRoles.Contentbox}']`) ??
        content.querySelector<HTMLElement>("[tabindex]:not([tabindex='-1'])");
    if (target !== null && !target.contains(document.activeElement)) {
        target.focus();
    }
}
