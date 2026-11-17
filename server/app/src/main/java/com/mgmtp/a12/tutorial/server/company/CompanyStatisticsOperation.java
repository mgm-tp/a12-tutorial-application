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

package com.mgmtp.a12.tutorial.server.company;

import com.googlecode.jsonrpc4j.JsonRpcParam;
import com.mgmtp.a12.dataservices.rpc.RemoteOperation;
import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.Map;

import static com.mgmtp.a12.tutorial.server.company.CompanyStatisticsOperation.GET_COMPANY_STATISTICS;

/**
 * Returns how many contacts of a company there are per customer type.
 */
@Slf4j
@RemoteOperation(name = GET_COMPANY_STATISTICS)
@Component
@RequiredArgsConstructor
public class CompanyStatisticsOperation {

    public static final String GET_COMPANY_STATISTICS = "GET_COMPANY_STATISTICS";

    private final CompanyQueryService companyQueryService;

    /**
     * Handles RPC calls to count the contacts of a company per customer type.
     *
     * @param companyName the name of the company (e.g., "Northwind Traders").
     * @return the number of contacts per customer type (e.g., {"vip": 1, "lead": 2}).
     */
    public Map<String, Long> rpc(@NonNull @JsonRpcParam("companyName") String companyName) {
        log.debug("{} called with parameters [companyName={}]", GET_COMPANY_STATISTICS, companyName);
        return companyQueryService.countContactsByCustomerType(companyName);
    }
}
