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

import type { ComponentProps, ReactElement } from "react";

import { type ComponentMap, DefaultComponentMap } from "@com.mgmtp.a12.overviewengine/overviewengine-core";
import { DataRoles } from "@com.mgmtp.a12.widgets/widgets-core";

type OverviewButtonProps = ComponentProps<ComponentMap["OverviewButton"]>;

/**
 * Renders the default button of the overview and marks it with the event of its Overview Model button,
 * so that the focus handling can find it.
 * display: contents keeps the layout of the button bar unchanged.
 */
export function OverviewButtonWithEvent(props: OverviewButtonProps): ReactElement {
    return (
        <span data-overview-event={props.buttonModel.event} style={{ display: "contents" }}>
            <DefaultComponentMap.OverviewButton {...props} />
        </span>
    );
}

/**
 * Finds the button of the overview that triggers the given event of the Overview Model, for example "add".
 */
export function findOverviewButton(view: HTMLElement, event: string): HTMLElement | null {
    return view.querySelector<HTMLElement>(`[data-overview-event='${event}'] [data-role='${DataRoles.Button}']`);
}
