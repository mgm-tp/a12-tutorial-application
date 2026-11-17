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

import { call, select, type SagaGenerator, takeLatest } from "typed-redux-saga";

import {
    type Activity,
    ActivityActions,
    ActivitySelectors,
    type Selector,
    StoreSagas
} from "@com.mgmtp.a12.client/client-core";

import { focus } from "./focus";

/**
 * Moves the focus when the user opens, cancels or saves a contact:
 * - a form is opened: focus the form,
 * - a form is cancelled: focus the row of the contact in the overview, or the add button for a new contact,
 * - a form is saved: focus the row of the contact once the overview has reloaded its data.
 */
export function* FocusHandlingSaga(): SagaGenerator<void> {
    let previouslyEditedInstance: string | undefined;

    function* handlePush(action: ReturnType<typeof ActivityActions.push>): SagaGenerator<void> {
        const { activity } = action.payload;
        if (!isContactActivity(activity.descriptor)) {
            return;
        }
        yield* call(focus, activity.id);
        previouslyEditedInstance = activity.descriptor.instance;
    }

    function* handleCancel(): SagaGenerator<void> {
        const latestActivity = yield* select(ActivitySelectors.latestActivity());
        if (latestActivity === undefined || !isContactActivity(latestActivity.descriptor)) {
            return;
        }
        if (isOverview(latestActivity.descriptor)) {
            // back at the overview: focus the row of the contact (or the add button, see focus)
            yield* call(focus, latestActivity.id, previouslyEditedInstance);
        } else {
            // back at another form
            yield* call(focus, latestActivity.id);
            previouslyEditedInstance = latestActivity.descriptor.instance;
        }
    }

    function* handleCommitDone(action: ReturnType<typeof ActivityActions.commit.done>): SagaGenerator<void> {
        const latestActivity = yield* select(ActivitySelectors.latestActivity());
        if (latestActivity === undefined || !isOverview(latestActivity.descriptor)) {
            return;
        }
        const instance = (action.payload.result as { instance?: string }).instance;

        // the overview reloads its data after the commit: wait until the new rows are there
        const isLoading = yield* call(() => StoreSagas.waitForStateChange(overviewLoadingState("loading")));
        if (!isLoading) {
            return;
        }
        const isLoaded = yield* call(() => StoreSagas.waitForStateChange(overviewLoadingState("loaded")));
        if (isLoaded) {
            const overview = yield* select(ActivitySelectors.latestActivity());
            if (overview !== undefined) {
                yield* call(focus, overview.id, instance);
            }
        }
    }

    yield* takeLatest(ActivityActions.push, handlePush);
    yield* takeLatest(ActivityActions.cancel, handleCancel);
    yield* takeLatest(ActivityActions.commit.done, handleCommitDone);
}

/**
 * Waits until the overview (the only activity left) reaches the given loading state.
 */
function overviewLoadingState(
    awaitedState: Activity.LoadingState
): Selector<{ stateChanged: boolean; returnValue: boolean }> {
    return (state) => {
        // the form is closed only when the overview is the only activity left
        if (Object.keys(ActivitySelectors.activities()(state)).length > 1) {
            return { stateChanged: false, returnValue: false };
        }
        const latestActivity = ActivitySelectors.latestActivity()(state);
        if (latestActivity === undefined || !isOverview(latestActivity.descriptor)) {
            return { stateChanged: true, returnValue: false };
        }
        const loadingState = ActivitySelectors.loadingState(latestActivity);
        if (loadingState.state === "error") {
            return { stateChanged: true, returnValue: false };
        }
        if (loadingState.state === awaitedState) {
            return { stateChanged: true, returnValue: true };
        }
        return { stateChanged: false, returnValue: false };
    };
}

function isContactActivity(descriptor: Activity.Descriptor): boolean {
    return descriptor.module === "Contact";
}

function isOverview(descriptor: Activity.Descriptor): boolean {
    return isContactActivity(descriptor) && descriptor.instance === undefined;
}
