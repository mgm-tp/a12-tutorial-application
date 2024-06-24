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

package com.mgmtp.a12.tutorial.server.addressvalidation;

import com.mgmtp.a12.dataservices.document.DocumentValidationResult;
import com.mgmtp.a12.dataservices.document.exception.DocumentValidationException;
import com.mgmtp.a12.tutorial.server.utils.Problem;

import java.util.List;

/**
 * Reports the problems of the address validation as validation errors of the document. Data Services returns them
 * like the errors of a modeled validation, so the form shows each message next to the field it belongs to.
 */
public class InvalidAddressException extends DocumentValidationException {

    public InvalidAddressException(List<? extends Problem> problems) {
        super(problems.stream().map(InvalidAddressException::toValidationResult).toList(), "Invalid address");
    }

    private static DocumentValidationResult toValidationResult(Problem problem) {
        return DocumentValidationResult.builder()
                .severityType("ERROR")
                .messageType("VALUE_ERROR")
                .errorCode("INVALID_ADDRESS")
                .errorFieldPointer(problem.getFieldPointer())
                .referencedFieldsPointers(List.of(problem.getFieldPointer()))
                .errorText(problem.getMessage())
                .build();
    }
}
