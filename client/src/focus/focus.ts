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

import { call, put, type SagaGenerator } from "typed-redux-saga";

import { NEW_INSTANCE_IDENTIFIER } from "@com.mgmtp.a12.client/client-core";
import { Events, OverviewEngineActions } from "@com.mgmtp.a12.overviewengine/overviewengine-core";

import { findOverviewButton } from "./OverviewButtonWithEvent";

/**
 * The ID of the element that wraps the view of an activity (see FocusTarget.tsx).
 */
export function focusTargetId(activityId: string): string {
    return `view-${activityId}`;
}

/**
 * Focuses the view of the given activity, or an element in it, once React has rendered it:
 * - no instance: the view itself,
 * - NEW_INSTANCE_IDENTIFIER: the add button of the overview,
 * - a document ID: the row of this document in the overview.
 */
export function* focus(activityId: string, instance?: string): SagaGenerator<void> {
    const view = yield* call(waitForElement, () => document.getElementById(focusTargetId(activityId)));
    // Keep the focus where it is if an element of the view already has it,
    // for example the field that the Form Engine focuses in a new form.
    if (view === undefined || view.contains(document.activeElement)) {
        return;
    }

    if (instance === undefined) {
        view.focus();
    } else if (instance === NEW_INSTANCE_IDENTIFIER) {
        const addButton = yield* call(waitForElement, () => findOverviewButton(view, "add"));
        (addButton ?? view).focus();
    } else {
        // The view keeps the focus if the row is not on the current page of the overview.
        view.focus();
        yield* put(
            OverviewEngineActions.event({
                activityId,
                engineAction: Events.onScrollToRow({ docRef: instance, autoFocus: true })
            })
        );
    }
}

/**
 * Resolves with the element as soon as it is in the page, or with undefined after the time limit.
 * React renders the page after the saga has handled the action, so the element may not be there yet.
 */
function waitForElement(find: () => HTMLElement | null, timeLimit = 1000): Promise<HTMLElement | undefined> {
    return new Promise((resolve) => {
        const element = find();
        if (element !== null) {
            resolve(element);
            return;
        }

        const observer = new MutationObserver(() => {
            const element = find();
            if (element !== null) {
                finish(element);
            }
        });
        const timer = setTimeout(() => finish(undefined), timeLimit);

        function finish(element: HTMLElement | undefined): void {
            clearTimeout(timer);
            observer.disconnect();
            resolve(element);
        }

        observer.observe(document, { subtree: true, childList: true });
    });
}
