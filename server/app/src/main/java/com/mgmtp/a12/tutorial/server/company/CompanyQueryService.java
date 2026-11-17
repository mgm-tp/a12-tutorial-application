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

import com.mgmtp.a12.dataservices.document.DataServicesDocument;
import com.mgmtp.a12.dataservices.document.DocumentReference;
import com.mgmtp.a12.dataservices.document.persistence.IDocumentRepository;
import com.mgmtp.a12.dataservices.query.DocumentTreeResult;
import com.mgmtp.a12.dataservices.query.Paging;
import com.mgmtp.a12.dataservices.query.QueryService;
import com.mgmtp.a12.dataservices.query.constraint.matching.ExactMatchOperator;
import com.mgmtp.a12.dataservices.query.constraint.matching.HasOperator;
import com.mgmtp.a12.dataservices.query.fields.ProjectionField;
import com.mgmtp.a12.dataservices.query.fields.aggregation.AggregationProjector;
import com.mgmtp.a12.dataservices.query.fields.aggregation.function.Count;
import com.mgmtp.a12.dataservices.query.topology.QueryRoot;
import com.mgmtp.a12.tutorial.server.typings.views.Contact_Dc;
import com.mgmtp.a12.tutorial.server.typings.views._contact_dc._contact.PersonalData;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static com.mgmtp.a12.tutorial.server.utils.Constants.COMPANY_CONTACT_RELATIONSHIP_MODEL;
import static com.mgmtp.a12.tutorial.server.utils.Constants.COMPANY_NAME_PATH;
import static com.mgmtp.a12.tutorial.server.utils.Constants.COMPANY_ROLE;
import static com.mgmtp.a12.tutorial.server.utils.Constants.CONTACT_MODEL_NAME;
import static com.mgmtp.a12.tutorial.server.utils.Constants.CONTACT_PERSONALDATA_CUSTOMER_TYPE_PATH;
import static java.util.stream.Collectors.toMap;

@Component
@RequiredArgsConstructor
public class CompanyQueryService {

    private final QueryService queryService;
    private final IDocumentRepository documentRepository;

    /**
     * Retrieves the contacts that are linked to the given company.
     *
     * @param companyName the name of the company (e.g., "Northwind Traders").
     * @return a list of {@link CompanyContact} objects of the contacts linked to the company.
     */
    public List<CompanyContact> getContacts(String companyName) {
        QueryRoot queryRoot = QueryRoot.builder()
                .targetDocumentModel(CONTACT_MODEL_NAME)
                .projectionName("document")
                .constraint(createCompanyConstraint(companyName))
                .paging(new Paging(0, 100))
                .build();
        List<DocumentReference> documentReferences = queryService.query(queryRoot, null).getContent().stream()
                .map(DocumentTreeResult.class::cast)
                .map(DocumentTreeResult::getDocRef)
                .toList();

        return documentRepository.findDocumentsByDocRefs(documentReferences).stream()
                .map(DataServicesDocument::getKernelDocument)
                .map(Contact_Dc::_viewOf)
                .map(this::mapToCompanyContact)
                .toList();
    }

    /**
     * Counts the contacts of the given company per customer type.
     *
     * @param companyName the name of the company (e.g., "Northwind Traders").
     * @return the number of contacts per customer type (e.g., {"vip": 1, "lead": 2}).
     */
    public Map<String, Long> countContactsByCustomerType(String companyName) {
        QueryRoot queryRoot = QueryRoot.builder()
                .targetDocumentModel(CONTACT_MODEL_NAME)
                .projectionName("document")
                .constraint(createCompanyConstraint(companyName))
                .aggregation(AggregationProjector.builder()
                        .groupingField(ProjectionField.builder()
                                .field(CONTACT_PERSONALDATA_CUSTOMER_TYPE_PATH)
                                .build())
                        .aggregation(Count.builder()
                                .field(CONTACT_PERSONALDATA_CUSTOMER_TYPE_PATH)
                                .build())
                        .build())
                .paging(new Paging(0, 100))
                .build();

        // every result is one group: a generated document with the grouping value and the count, e.g. ["lead", 2]
        return queryService.query(queryRoot, null).getContent().stream()
                .map(DocumentTreeResult.class::cast)
                .map(DocumentTreeResult::getDocument)
                .collect(toMap(
                        (JsonNode group) -> group.get(0).asString(),
                        (JsonNode group) -> group.get(1).asLong()
                ));
    }

    /**
     * Creates a has-operator that matches the contacts linked to the company with the given name.
     *
     * @param companyName the name of the company.
     * @return the operator with the given company name.
     */
    private HasOperator createCompanyConstraint(String companyName) {
        return HasOperator.builder()
                .relationshipModel(COMPANY_CONTACT_RELATIONSHIP_MODEL)
                .targetRole(COMPANY_ROLE)
                .constraint(ExactMatchOperator.builder()
                        .field(COMPANY_NAME_PATH)
                        .value(companyName)
                        .build())
                .build();
    }

    /**
     * Maps a {@link Contact_Dc} to a {@link CompanyContact} object.
     *
     * @param contactDoc the document representing the contact.
     * @return a {@link CompanyContact} object populated with data from the document.
     */
    private CompanyContact mapToCompanyContact(Contact_Dc contactDoc) {
        PersonalData personalData = contactDoc.contact().personalData();
        return CompanyContact.builder()
                .firstName(personalData.firstName())
                .lastName(personalData.lastName())
                .customerType(Optional.ofNullable(personalData.customerType()).map(Enum::name).orElse(""))
                .build();
    }
}
