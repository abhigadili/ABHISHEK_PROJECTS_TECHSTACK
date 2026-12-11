#!/usr/bin/env python3
"""
RCX BP Middleware — Complete Flow Guide PDF Generator
Output: /home/agadili/202606171000_rcx-bp-middleware-flows.pdf
"""

import sys
sys.path.insert(0, '/home/agadili/rcx/middleware/claude-prompts/pdf_theme')
from rcx_pdf_theme import (
    RcxPdfDoc, sp, pb,
    cover_page, section_header, callout_box,
    tech_card_grid, two_col_cards, step_list,
    file_table, api_table, code_block, two_col_code,
    arch_flow_row, diagram_card, badge_pills_row,
    check_list, wide_table,
    C_NAVY, C_BLUE, C_TEAL, C_TEAL_DARK, C_PINK,
    C_ORANGE, C_PURPLE, C_BROWN, C_GREEN, C_RED,
    C_MUTED, C_GREY_LIGHT, C_WHITE, C_BLACK,
    ST, CW, PW, PH, L_MARGIN, R_MARGIN, T_MARGIN, B_MARGIN,
)
from reportlab.platypus import (
    Paragraph, Spacer, Table, TableStyle, PageBreak,
    NextPageTemplate, BaseDocTemplate, Frame, PageTemplate,
    KeepTogether,
)
from reportlab.lib import colors
from reportlab.lib.units import cm

OUTPUT  = '/home/agadili/202606171000_rcx-bp-middleware-flows.pdf'
SERVICE = 'RCX BP Middleware'


def _tbl(data, col_widths, header_color=None):
    """Build a plain styled table."""
    if header_color is None:
        header_color = C_NAVY
    t = Table(data, colWidths=col_widths)
    t.setStyle(TableStyle([
        ('BACKGROUND',     (0, 0), (-1, 0),  header_color),
        ('TEXTCOLOR',      (0, 0), (-1, 0),  colors.white),
        ('FONTNAME',       (0, 0), (-1, 0),  'Helvetica-Bold'),
        ('FONTSIZE',       (0, 0), (-1, 0),  8.5),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#F5F5F5'), colors.white]),
        ('FONTSIZE',       (0, 1), (-1, -1), 8),
        ('GRID',           (0, 0), (-1, -1), 0.3, colors.HexColor('#CCCCCC')),
        ('VALIGN',         (0, 0), (-1, -1), 'MIDDLE'),
        ('LEFTPADDING',    (0, 0), (-1, -1), 5),
        ('RIGHTPADDING',   (0, 0), (-1, -1), 5),
        ('TOPPADDING',     (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING',  (0, 0), (-1, -1), 4),
    ]))
    return t


def _steps(pairs, start=1):
    """Convert (title, body) tuple list to step_list dicts."""
    return step_list([
        {"num": i + start, "title": t, "body": b}
        for i, (t, b) in enumerate(pairs)
    ])


def _code(text):
    """Convert multiline string to code_block (list of lines)."""
    return code_block(text.strip().splitlines())


def _two_code(left_label, left_text, right_label, right_text):
    """two_col_code wrapper for multiline strings."""
    return two_col_code(
        left_label,  left_text.strip().splitlines(),
        right_label, right_text.strip().splitlines(),
    )


class BpMiddlewarePdfDoc(RcxPdfDoc):
    def build(self):
        sn = self.service_name

        def _cover_bg(canv, doc):
            canv.saveState()
            canv.setFillColor(colors.HexColor("#0D1B35"))
            canv.rect(0, 0, PW, PH, fill=1, stroke=0)
            canv.setFillColor(colors.HexColor("#1B2A4A"))
            canv.rect(0, PH * 0.82, PW, PH * 0.18, fill=1, stroke=0)
            cx, cy = PW / 2, PH * 0.655
            canv.setFillColor(colors.HexColor("#1565C0"))
            canv.circle(cx, cy, 34, fill=1, stroke=0)
            canv.setFillColor(colors.HexColor("#0D47A1"))
            canv.circle(cx, cy, 26, fill=1, stroke=0)
            canv.setFillColor(colors.white)
            canv.setFont('Helvetica-Bold', 10)
            canv.drawCentredString(cx, cy - 3, 'BP')
            canv.drawCentredString(cx, cy - 14, 'MW')
            canv.restoreState()

        def _content_bg(canv, doc):
            canv.saveState()
            canv.setStrokeColor(colors.HexColor("#E0E0E0"))
            canv.setLineWidth(0.5)
            canv.line(L_MARGIN, 1.3 * cm, PW - R_MARGIN, 1.3 * cm)
            canv.setFont('Helvetica', 8)
            canv.setFillColor(colors.HexColor("#757575"))
            canv.drawString(L_MARGIN, 0.8 * cm, sn + '  —  BP Client Flow Reference Guide')
            canv.drawRightString(PW - R_MARGIN, 0.8 * cm, f'Page {doc.page}')
            canv.restoreState()

        cover_frame   = Frame(L_MARGIN, B_MARGIN, CW, PH - T_MARGIN - B_MARGIN, id='cover')
        content_frame = Frame(L_MARGIN, B_MARGIN + 0.8*cm, CW,
                              PH - T_MARGIN - B_MARGIN - 0.8*cm, id='content')
        cover_tpl   = PageTemplate(id='Cover',  frames=[cover_frame],   onPage=_cover_bg)
        content_tpl = PageTemplate(id='Later',  frames=[content_frame], onPage=_content_bg)

        bdoc = BaseDocTemplate(
            self.output_path, pagesize=(PW, PH),
            leftMargin=L_MARGIN, rightMargin=R_MARGIN,
            topMargin=T_MARGIN,  bottomMargin=B_MARGIN,
        )
        bdoc.addPageTemplates([cover_tpl, content_tpl])
        story = self._build_story()
        bdoc.build(story)
        print(f"PDF written → {self.output_path}")

    # ─────────────────────────────────────────────────────────────────
    def _build_story(self):
        s = []

        # ── Cover ─────────────────────────────────────────────────────
        s += cover_page(
            SERVICE,
            'BP Client Flow Reference Guide',
            ['Spring Boot 3.4.1', 'Java 21', 'Spring Integration DSL', 'Kafka', 'MongoDB'],
            'Every flow explained step-by-step with code examples for Spring Integration, '
            'Kafka, MongoDB & External Systems. Covers 18 flows: POS TCP, Enrollment, '
            'FastLink, Offers, Rewards Catalog, Salesforce, CompQueue Audit.',
        )

        # ── TOC ───────────────────────────────────────────────────────
        s.append(NextPageTemplate('Later'))
        s.append(PageBreak())
        s.append(section_header('Table of Contents'))
        s.append(sp(8))
        toc = [
            ['#', 'Section', 'Topic'],
            ['1', 'Architecture Overview', 'What is rcx-bp-middleware and how it fits the BP ecosystem'],
            ['2', 'Core Building Blocks', 'Controllers, Gateways, Channels, Routers, Transformers'],
            ['3', 'Flow 1', 'Connexus POS TCP — GetRewards (v1.1 & v1.3)'],
            ['4', 'Flow 2', 'Connexus POS TCP — FinalizeRewards'],
            ['5', 'Flow 3', 'Connexus POS TCP — CancelTransaction & ReverseTransaction'],
            ['6', 'Flow 4', 'Connexus POS TCP — EndPeriod & GetLoyaltyOnlineStatus'],
            ['7', 'Flow 5', 'Member Enrollment — POST /api/v1/members/enroll'],
            ['8', 'Flow 6', 'Add Loyalty Card — POST /api/v1/loyaltyids'],
            ['9', 'Flow 7', 'Get Loyalty IDs — GET /api/v1/loyaltyids'],
            ['10', 'Flow 8', 'Change FastLink — POST /api/v1/extapi/loyaltyids/changefastlink'],
            ['11', 'Flow 9', 'Remove FastLink — POST /api/v1/extapi/loyaltyids/removefastlink'],
            ['12', 'Flow 10', 'Remove Linked CC — POST /api/v1/extapi/loyaltyids/removelinkedCC'],
            ['13', 'Flow 11', 'Add Offer — POST /api/v1/extapi/offer'],
            ['14', 'Flow 12', 'Rewards Catalog — GET /api/v1/extapi/member/{id}/rewardscatalog'],
            ['15', 'Flow 13', 'FastLink Lookup — Single LID — GET /api/v1/fastlink/loyaltyid/{lid}'],
            ['16', 'Flow 14', 'FastLink Lookup — Multiple LIDs — POST /api/v1/fastlink/loyaltyid'],
            ['17', 'Flow 15', 'FastLink Lookup — LoyInstr — POST /api/v1/fastlink/loyInstr'],
            ['18', 'Flow 16', 'Salesforce Member Update — POST /api/v1/extapi/salesforce/member'],
            ['19', 'Flow 17', 'CompQueue / Audit Kafka Publishing'],
            ['20', 'Flow 18', 'Middleware Event Kafka Publishing'],
            ['21', 'Error Handling', 'Per-flow error handlers and channels'],
            ['22', 'Configuration Reference', 'Key properties and environment variables'],
        ]
        s.append(_tbl(toc, [1*cm, 3.2*cm, CW-4.2*cm]))
        s.append(sp(12))

        # ════════════════════════════════════════════════
        # 1. ARCHITECTURE OVERVIEW
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('1. Architecture Overview'))
        s.append(sp(8))
        s.append(callout_box(
            'rcx-bp-middleware is a Spring Boot 3.4.1 / Java 21 middleware service that acts as the '
            'central integration hub between BP (loyalty program) systems and the RCX (ReactorCX) '
            'Loyalty Orchestration Platform. It translates POS XML protocols, REST API calls, and '
            'Salesforce events into unified RCX CRUD/Activity API calls, while publishing audit '
            'messages to Kafka (CompQueue) and streaming events downstream.',
            prefix='What is rcx-bp-middleware?',
        ))
        s.append(sp(8))
        s.append(callout_box(
            'POS terminals via TCP (port 9998) — XML/JAXB Connexus protocol v1.1 and v1.3 | '
            'BPme App via REST HTTP | RCX CRUD API — member enrollment, loyalty ID management | '
            'RCX Client Java SDK — activity submission, offers, rewards catalog | '
            'Kafka — CompQueue audit topic, events topic, non-members topic, POS transactions topic | '
            'MongoDB — FastLink card store, discounts, reward eligible items | '
            'Kroger External Loyalty Host — fuel/grocery rewards | '
            'Salesforce CRM — member profile update events',
            prefix='Key Integration Points:',
            style='navy',
        ))
        s.append(sp(10))

        s.append(section_header('Technology Stack'))
        s.append(sp(8))
        tech_cards = [
            {"title": "Spring Boot 3.4.1", "color": C_NAVY,
             "what": "Application framework with auto-config",
             "where": "RcxBpMiddlewareApplication.java"},
            {"title": "Spring Integration DSL", "color": C_BLUE,
             "what": "Message-driven flow orchestration",
             "where": "service/integration/*.java"},
            {"title": "Java 21", "color": C_TEAL,
             "what": "Runtime with virtual threads support",
             "where": "pom.xml — java.version=21"},
            {"title": "Spring Kafka", "color": C_ORANGE,
             "what": "Kafka outbound channel adapters",
             "where": "KafkaConfig.java, CompQueueIntegrationFlow.java"},
            {"title": "Spring Data MongoDB", "color": C_GREEN,
             "what": "FastLink card and discount repositories",
             "where": "service/repository/*.java"},
            {"title": "JAXB / Jakarta XML Bind", "color": C_PURPLE,
             "what": "Connexus POS XML serialization/deserialization",
             "where": "resources/xsd/, JAXBToXMLStringTransformer.java"},
            {"title": "MapStruct", "color": C_TEAL_DARK,
             "what": "Compile-time type-safe object mapping",
             "where": "service/mapper/**/*.java (40+ mappers)"},
            {"title": "rcx-client-java-sdk 1.1.1", "color": C_BROWN,
             "what": "RCX Activity API and Rewards SDK calls",
             "where": "ExtApiOfferTransformer, ExtApiRewardCatalogTransformer"},
            {"title": "Swagger / SpringDoc", "color": C_PINK,
             "what": "API documentation",
             "where": "Available at /swagger"},
        ]
        s += tech_card_grid(tech_cards)
        s.append(sp(8))

        s.append(section_header('System Connections Diagram', 'High-level integration map'))
        s.append(sp(8))
        arch_data = [
            ['Source / Client', 'Protocol', 'Direction', 'Destination'],
            ['BP Fuel POS Terminal', 'TCP port 9998 + Connexus XML', '→', 'rcx-bp-middleware (TcpConfig)'],
            ['BPme Mobile App', 'REST HTTP JSON', '→', 'rcx-bp-middleware (REST Controllers)'],
            ['Salesforce CRM', 'REST HTTP JSON', '→', 'rcx-bp-middleware (/api/v1/extapi/salesforce/member)'],
            ['rcx-bp-middleware', 'REST HTTP JSON', '→', 'RCX CRUD API (member enrollment, loyalty IDs)'],
            ['rcx-bp-middleware', 'RCX SDK', '→', 'RCX Activity API (offers, rewards catalog)'],
            ['rcx-bp-middleware', 'Kafka producer', '→', 'COMPQ_TOPIC_NAME (audit/compliance)'],
            ['rcx-bp-middleware', 'Kafka producer', '→', 'MIDDLEWARE_EVENTS_KAFKA_TOPIC (domain events)'],
            ['rcx-bp-middleware', 'Kafka producer', '→', 'POS_TRANSACTIONS_TOPIC_NAME (finalize rewards)'],
            ['rcx-bp-middleware', 'Kafka producer', '→', 'NON_MEMBERS_TOPIC_NAME (non-member activity)'],
            ['rcx-bp-middleware', 'MongoDB queries', '→', 'FastLinkCard, DiscountDetails, RewardEligibleItems'],
            ['rcx-bp-middleware', 'REST HTTP', '→', 'Kroger External Loyalty API (grocery rewards)'],
        ]
        s.append(_tbl(arch_data, [CW*0.22, CW*0.22, CW*0.06, CW*0.50]))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # 2. CORE BUILDING BLOCKS
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('2. Core Building Blocks'))
        s.append(sp(8))
        s.append(callout_box(
            'Controller (REST/TCP) → Gateway → Message Channel → Router → Channel → '
            'Transformer → External Call → Response → Controller Response\n\n'
            'Gateways bridge synchronous controller calls into the async message world. '
            'Channels are Spring DirectChannel beans (single-threaded, in-memory). '
            'Routers inspect message headers to pick the right downstream channel. '
            'Transformers call external systems and return results.',
            prefix='Spring Integration Message Pipeline:',
        ))
        s.append(sp(8))

        bb = [
            ['Component', 'Count', 'Description'],
            ['REST Controllers', '5', 'Entry points for HTTP: ExtApiController, CrudPassThroughInterceptingController, FastlinkController, SalesforceEventController, ConexxusPosHttpController'],
            ['TCP Server', '1', 'TcpConfig — Spring Integration TCP server on port 9998. Receives Connexus POS XML requests.'],
            ['Gateways', '6', 'ExtApiGateway, ExtApiLoyaltyIdsGateway, FastlinkGateway, CrudPassThroughInterceptingGateway, SalesforceEventRequestGateway, TcpGateway'],
            ['Message Channels', '30+', 'Spring DirectChannel beans. requestInChannel (TCP/HTTP inbound), specialized channels per flow, Kafka channels for async publish.'],
            ['Routers', '6', 'POSRequestLoyaltyPartnerRouter, ExtApiLoyaltyIdsRequestRouter, FastlinkRequestRouter, CrudPassThroughRequestRouter, SalesforceRequestRouter, ExtApiRequestRouter'],
            ['Transformers', '35+', 'Per-flow classes calling external systems. POS transformers call Connexus handlers. CRUD transformers call RCX CRUD API. Kafka transformers serialize to JSON.'],
            ['Connexus Handlers', '2', 'ConexxusV1Handler (protocol v1.1) and ConexxusV3Handler (protocol v1.3). Extract loyalty IDs, call Kroger, map responses.'],
            ['Mappers', '40+', 'MapStruct compile-time type-safe mappers. Convert Connexus JAXB ↔ RCX models. FastLink entity ↔ DTO.'],
            ['Repositories', '4', 'FastLinkCardRepository, DiscountRepository, RewardEligibleItemsRepository, POSLoyaltyIdAttributionRepository (all MongoDB)'],
            ['Error Handlers', '10+', 'Per-flow error handler classes. Log errors and return XML/JSON error responses.'],
            ['Integration Flows', '15+', 'CompQueueIntegrationFlow, CrudPassThroughInterceptingIntegrationFlow, FastlinkIntegrationFlow, POSRequestPayloadIntegrationFlow, MiddlewareEventIntegrationFlow, etc.'],
        ]
        s.append(_tbl(bb, [CW*0.22, CW*0.08, CW*0.70]))
        s.append(sp(10))

        s.append(section_header('Application Headers — How Context Flows'))
        s.append(sp(6))
        s.append(callout_box(
            'Every request uses RCXThreadContext.getAttributes().get(APPLICATION_HEADERS_KEY) to carry '
            'a Map<String, Object> of headers through the entire Spring Integration flow. '
            'Key headers set per request:\n\n'
            'HEADER_RCX_REQUEST_NAME — identifies the flow (e.g. "changefastlink", "addcard")\n'
            'HTTP_METHOD_TYPE — POST or GET\n'
            'LOYALTY_ID — the member loyalty ID\n'
            'X_IS_WRITE_MESSAGE — true for write operations, false for reads\n'
            'X_IS_REQUEST_MESSAGE — always true for incoming requests\n'
            'BUFFER_MESSAGE_KEY — Kafka partition key (loyaltyId or salesforceId)\n'
            'X_CORRELATION_ID — MDC correlation ID for log tracing',
            prefix='RCXThreadContext Application Headers:',
            style='navy',
        ))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 1 — POS GetRewards
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 1: Connexus POS TCP — GetRewards', 'Connexus v1.1 and v1.3 protocol'))
        s.append(sp(8))
        s.append(callout_box(
            'A POS terminal at a BP fuel station sends a GetRewards XML request over TCP asking '
            '"what rewards is this loyalty member eligible for?" The middleware returns available '
            'fuel/non-fuel discounts and prompting messages in Connexus XML format.',
            prefix='Purpose:',
            style='navy',
        ))
        s.append(sp(8))
        s += _steps([
            ('TCP Inbound — Port 9998',
             'POS terminal connects to TCP port 9998 and sends a Connexus XML GetRewards request. '
             'Spring Integration TcpInboundGateway (configured in TcpConfig.java) receives raw bytes.'),
            ('requestInChannel + RequestInChannelInterceptor',
             'Raw TCP bytes arrive on requestInChannel. RequestInChannelInterceptor fires and unmarshals '
             'the XML to a JAXB GetRewardsRequest object using Jaxb2Marshaller '
             '(conexxusV1Jaxb2Marshaller for v1.1, conexxusV3Jaxb2Marshaller for v1.3).'),
            ('Protocol Version Detection',
             'Interceptor reads pos-loyalty-interface-version from the RequestHeader XML element. '
             'If "1.1" → sets V1 context (ConexxusV1Handler). If "1.3" → sets V3 context (ConexxusV3Handler). '
             'V3 has additional fields and enhanced tracking.'),
            ('POSRequestLoyaltyPartnerRouter',
             'Reads message headers set by the interceptor to determine request type. '
             'Routes GetRewards messages to getRewardsRequestPayloadChannel.'),
            ('getRewardsRequestPayloadChannel + Wire Tap',
             'Flow has a wireTap to releaseLockIntegrationChannel for concurrent duplicate request '
             'prevention (lock management). Main flow continues to handler.'),
            ('ConexxusV1Handler / ConexxusV3Handler — getLoyaltyIdData()',
             'Handler.getLoyaltyIdData() extracts the loyalty ID from the JAXB request. '
             'Checks Track1 (FIS format: 13-digit starting with "60435"), Track2, Track3, '
             'or direct LoyaltyID field. Stores in ConexxusContext for the current request.'),
            ('Kroger External Loyalty Host Check',
             'If kroger.enabled=true and the loyalty ID BIN range matches (12-digit prefix in '
             'kroger.loyaltyIdBinRanges), KrogerLoyaltyHostServiceHandler calls the Kroger '
             'external loyalty API to fetch grocery reward discounts. Results aggregated into '
             'AggregatedLoyaltyHostResponse with fuel + grocery discounts combined.'),
            ('GetRewardsRequestMapper (v1 or v3)',
             'Maps JAXB GetRewardsRequest + loyalty ID data into an RCX HTTP request model. '
             'ConexxusToRcxRequestHttpMapper adds programId, userId, siteId, and other required headers.'),
            ('CrudPassThroughClientHandler — RCX API Call',
             'Sends the mapped request to RCX CRUD/Activity API via HTTP. '
             'Receives JSON GetRewards response with member balance, eligible rewards, and discount amounts.'),
            ('GetRewardsResponseMapper (v1 or v3)',
             'Maps the RCX JSON response to JAXB GetRewardsResponse. '
             'Populates FuelLineItemBestOffers (fuel discounts per gallon), '
             'non-fuel discount items, reward limits, and receipt descriptions.'),
            ('Prompting Logic',
             'If member has redeemable points, prompting message is set: '
             '"USE %d PTS for $%s?" (short) / "USE %d POINTS for $%s? (Y/N)" (long). '
             'Templates configured via conexxus.prompting.reward-text-short and reward-text-long.'),
            ('jaxbToXMLStringTransformationChannel',
             'JAXBToXMLStringTransformer marshals the JAXB GetRewardsResponse to XML string '
             'using the same Jaxb2Marshaller. Non-member events published to nonMembersChannel '
             'if no loyalty member found.'),
            ('responseOutChannel → TCP Reply',
             'XML string sent to responseOutChannel. Spring Integration TCP server writes it '
             'back to the POS terminal socket as the synchronous response.'),
            ('CompQueue Audit',
             'Original request and response XML both published to Kafka CompQueue topic '
             'via compQueueRequestChannel and compQueueResponseChannel for compliance audit.'),
        ])
        s.append(sp(8))

        s.append(section_header('GetRewards — Example Connexus v1.1 XML Request'))
        s.append(sp(6))
        s.append(_code('''<?xml version="1.0" encoding="UTF-8"?>
<GetRewardsRequest xmlns="http://pcats.schema.naxml.loyalty.v01">
  <RequestHeader>
    <RequestId>TXN-2024-001</RequestId>
    <PosLoyaltyInterfaceVersion>1.1</PosLoyaltyInterfaceVersion>
    <TransactionSequenceId>12345</TransactionSequenceId>
    <BusinessDay>2024-06-17</BusinessDay>
    <SiteId>SITE-0042</SiteId>
  </RequestHeader>
  <LoyaltyID entryMethod="Manual" track1="6043512345678901"/>
  <TransactionLine lineNumber="1" upc="001234567890" quantity="10.0"/>
</GetRewardsRequest>'''))
        s.append(sp(8))
        s.append(section_header('GetRewards — Example Response XML'))
        s.append(sp(6))
        s.append(_code('''<?xml version="1.0" encoding="UTF-8"?>
<GetRewardsResponse xmlns="http://pcats.schema.naxml.loyalty.v01">
  <ResponseHeader>
    <RequestId>TXN-2024-001</RequestId>
    <ResponseCode>000</ResponseCode>
    <LoyaltyId>6043512345678901</LoyaltyId>
  </ResponseHeader>
  <FuelRewards>
    <FuelDiscount discountMethod="amountOffPPU">
      <DiscountAmount>0.10</DiscountAmount>         <!-- 10 cents off per gallon -->
      <ReceiptDescShort>BPme Rewards</ReceiptDescShort>
      <ReceiptDescLong>BPme REWARDS</ReceiptDescLong>
    </FuelDiscount>
  </FuelRewards>
  <Prompting>
    <PromptText short="USE 500 PTS for $5.00?" long="USE 500 POINTS for $5.00? (Y/N)"/>
  </Prompting>
</GetRewardsResponse>'''))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 2 — FinalizeRewards
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 2: Connexus POS TCP — FinalizeRewards'))
        s.append(sp(8))
        s.append(callout_box(
            'After the customer fuels up and rewards are applied, the POS sends FinalizeRewards '
            'to commit the redemption. The middleware records the actual fuel purchase, discount applied, '
            'and publishes a POS transaction event to Kafka.',
            prefix='Purpose:',
            style='navy',
        ))
        s.append(sp(8))
        s += _steps([
            ('TCP Inbound — Port 9998',
             'POS sends Connexus FinalizeRewards XML over TCP. Received on port 9998.'),
            ('requestInChannel + RequestInChannelInterceptor',
             'XML unmarshalled to JAXB FinalizeRewardsRequest. Protocol version detected (v1.1 or v1.3).'),
            ('POSRequestLoyaltyPartnerRouter',
             'Routes FinalizeRewards message to finalizeRewardsRequestPayloadChannel.'),
            ('ConexxusV1Handler / ConexxusV3Handler — isFinalizeRewardsRequest()',
             'Handler confirms this is a FinalizeRewards request. Extracts loyalty ID. '
             'Checks transaction lines for Kroger rewards — looks for tenderCode = LOYALTY_OFFER '
             'or promotionReason = FUEL_LINE_PROMOTION_REASON_LOYALTY_OFFER.'),
            ('FinalizeRewardsRequestMapper (v1 or v3)',
             'Maps JAXB FinalizeRewardsRequest to RCX activity request. Captures '
             'fuel sale amount, gallons purchased, price-per-unit, and fuel reward applied.'),
            ('RCX Activity API Call',
             'CrudPassThroughClientHandler submits FinalizeRewards activity to RCX API. '
             'This commits the redemption to the member\'s loyalty account and deducts points.'),
            ('Kroger External Host FinalizeRewards',
             'If Kroger rewards were applied (from GetRewards step), '
             'LoyaltyHostActivityRequestMapper builds Kroger finalize request. '
             'KrogerLoyaltyHostServiceHandler calls Kroger API to commit grocery rewards.'),
            ('FinalizeRewardResponseMapper (v1 or v3)',
             'Maps RCX activity response to JAXB FinalizeRewardsResponse with success/failure codes.'),
            ('POS Transaction Event — Kafka',
             'PosPartnerFinalizeRewardsRequestEventMsgTransformer (v1 or v3) builds '
             'PosPartnerTransactionEvent with siteId, transactionId, loyaltyId, discountApplied, '
             'gallons, and Kroger discount details. Published to posTransactionsChannel '
             '→ Kafka POS_TRANSACTIONS_TOPIC_NAME.'),
            ('JAXBToXMLStringTransformer + TCP Reply',
             'FinalizeRewardsResponse marshalled to XML string and sent back via responseOutChannel → TCP socket.'),
            ('CompQueue Audit',
             'Request and response published to Kafka CompQueue topic.'),
        ])
        s.append(sp(8))
        s.append(section_header('FinalizeRewards — Example XML Snippet'))
        s.append(sp(6))
        s.append(_code('''<?xml version="1.0" encoding="UTF-8"?>
<FinalizeRewardsRequest xmlns="http://pcats.schema.naxml.loyalty.v01">
  <RequestHeader>
    <RequestId>TXN-2024-002</RequestId>
    <PosLoyaltyInterfaceVersion>1.1</PosLoyaltyInterfaceVersion>
    <SiteId>SITE-0042</SiteId>
  </RequestHeader>
  <LoyaltyID track1="6043512345678901"/>
  <FuelPurchase>
    <FuelSaleAmount>45.50</FuelSaleAmount>     <!-- total fuel cost -->
    <FuelSaleQuantity>10.5</FuelSaleQuantity>  <!-- gallons -->
    <PricePerUnit>4.33</PricePerUnit>          <!-- $ per gallon -->
    <FuelRewardApplied>0.10</FuelRewardApplied><!-- discount per gallon applied -->
  </FuelPurchase>
  <TransactionLine lineNumber="1">
    <PromotionLineItem tenderCode="LOYALTY_OFFER">
      <DiscountAmount>1.05</DiscountAmount>    <!-- 10.5 gal * $0.10 = $1.05 saved -->
    </PromotionLineItem>
  </TransactionLine>
</FinalizeRewardsRequest>'''))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 3 — Cancel + Reverse
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 3: Connexus POS TCP — Cancel & Reverse Transactions'))
        s.append(sp(8))
        s.append(callout_box(
            'CancelTransaction: Customer cancels before fueling — locked rewards are released. '
            'ReverseTransaction: Post-fueling reversal (cashier error) — committed rewards are reversed.',
            prefix='Purpose:',
            style='orange',
        ))
        s.append(sp(8))
        s += _steps([
            ('TCP Inbound',
             'Connexus CancelTransactionRequest or ReverseTransactionRequest XML received on TCP port 9998.'),
            ('Interceptor + Unmarshal',
             'RequestInChannelInterceptor detects request type and unmarshals XML to corresponding JAXB object.'),
            ('POSRequestLoyaltyPartnerRouter',
             'Routes to cancelTransactionRequestPayloadChannel or reverseTransactionRequestPayloadChannel.'),
            ('ConexxusV1Handler / ConexxusV3Handler via Delegator',
             'Processed via ConexxusV1RequestDelegator or ConexxusV3RequestDelegator. '
             'Handler calls isCancelTransactionRequest() or isReverseTransactionRequest() to confirm.'),
            ('CancelTransactionMapper / ReverseTransactionMapper',
             'Maps JAXB request to RCX cancel/reverse activity request. '
             'Populates loyalty ID, transaction ID, and site ID.'),
            ('RCX API Call',
             'Cancel or reverse activity submitted to RCX API. '
             'CancelTransaction releases any locked reward points. '
             'ReverseTransaction restores points to member account.'),
            ('Response Mapping + XML Reply',
             'Response mapped to JAXB. Marshalled to XML string. Sent back to POS via TCP.'),
            ('CompQueue Audit',
             'Request + response published to Kafka CompQueue topic.'),
        ])
        s.append(sp(8))
        s.append(callout_box(
            'CancelRedemption is a special sub-flow where the transformer returns an empty response '
            'directly to responseOutChannel (no RCX API call needed). Used for immediate '
            'acknowledgement before any reward has been committed. The channel routes to '
            'cancelRedemptionRequestPayloadChannel and the transformer returns an empty message body.',
            prefix='Special Case — CancelRedemption:',
            style='yellow',
        ))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 4 — EndPeriod + GetLoyaltyOnlineStatus
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 4: Connexus POS TCP — EndPeriod & GetLoyaltyOnlineStatus'))
        s.append(sp(8))
        s.append(callout_box(
            'EndPeriod: Sent by POS at the end of each business day/period to close out the loyalty session. '
            'GetLoyaltyOnlineStatus: POS health-check — "is the loyalty system online and reachable?"',
            prefix='Purpose:',
            style='navy',
        ))
        s.append(sp(8))
        s += _steps([
            ('TCP Inbound',
             'EndPeriodRequest or GetLoyaltyOnlineStatusRequest XML received on TCP port 9998.'),
            ('Interceptor + Unmarshal',
             'XML unmarshalled to JAXB EndPeriodRequest or GetLoyaltyOnlineStatusRequest.'),
            ('POSRequestLoyaltyPartnerRouter',
             'Routes to endPeriodRequestPayloadChannel or getLoyaltyOnlineStatusPayloadChannel.'),
            ('Handler + Mapper',
             'EndPeriodRequestResponseMapper builds RCX end-period request. '
             'GetLoyaltyOnlineStatusMapper (v1 or v3) checks RCX connectivity.'),
            ('RCX API / Health Check',
             'For EndPeriod: RCX end-period activity API call. '
             'For GetLoyaltyOnlineStatus: checks RCX API reachability and returns online/offline status.'),
            ('Response + XML Reply',
             'JAXB response built, marshalled to XML string, sent back via TCP.'),
            ('Audit',
             'Request + response published to Kafka CompQueue topic.'),
        ])
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 5 — Member Enrollment
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 5: Member Enrollment', 'POST /api/v1/members/enroll'))
        s.append(sp(8))
        s.append(callout_box(
            'Enrolls a new member in the BP loyalty program. The BPme App or a partner system '
            'sends a Profile JSON payload. Validation ensures either a SalesforceID or DigitalID '
            'is present. On success, the member is created in RCX and the full transaction is '
            'audited to Kafka CompQueue.',
            prefix='Purpose:',
            style='navy',
        ))
        s.append(sp(8))
        s += _steps([
            ('HTTP POST /api/v1/members/enroll',
             'CrudPassThroughInterceptingController.memberEnrollment() receives Profile JSON body '
             'with member details: firstName, lastName, email, phone, salesforceId, digitalId.'),
            ('Header Enrichment',
             'Sets HEADER_RCX_REQUEST_NAME = "memberenrollment", HTTP_METHOD_TYPE = POST. '
             'Extracts DigitalID (x-did header) and SalesforceID (x-sfid header) from incoming request.'),
            ('Validation',
             'LoyaltyOrchestrationAPIsMapper.validateEnrollmentRequest(profile, sfId, did) checks '
             'that either SalesforceID or DigitalID is present. If both are missing → throws '
             'CrudPassThroughPreprocessingValidationException with error code and HTTP 400.'),
            ('Validation Failure Path',
             'Build ErrorResponse JSON. Send Profile payload to crudCompQueueRequestChannel for audit. '
             'Send ErrorResponse to crudCompQueueResponseChannel for audit. '
             'Return HTTP 400 immediately — does NOT call RCX CRUD API.'),
            ('BUFFER_MESSAGE_KEY',
             'Sets Kafka partition key to SalesforceID (if present) or literal "enrollment" as fallback. '
             'This key ensures all messages for the same member land on the same Kafka partition.'),
            ('CrudPassThroughInterceptingGateway → crudPassThroughInterceptingRequestChannel',
             'Happy path: gateway sends Spring Integration message with payload=Profile and '
             'headers=applicationHeaders to the main integration channel.'),
            ('CrudPassThroughRequestRouter',
             'Reads HEADER_RCX_REQUEST_NAME = "memberenrollment" → routes to '
             'crudPassThroughEnrollmentInterceptingRequestChannel.'),
            ('CrudPassThroughEnrollmentInterceptingTransformer',
             'Forwards enrollment POST /api/v1/members/enroll to RCX CRUD API. '
             'Forwards required headers: x-did (Digital ID) and x-bp-correlation-id (Correlation ID).'),
            ('RCX CRUD API Response',
             'RCX creates the member record and returns membership details '
             'including the new memberId, loyaltyTier, and enrollmentDate.'),
            ('CompQueue Audit (success path)',
             'CrudCompQueueRequestMessageTransformer serializes request. '
             'CrudCompQueueResponseMessageTransformer serializes response. '
             'Both published to Kafka COMPQ_TOPIC_NAME for compliance audit.'),
            ('HTTP Response',
             'Returns 200 OK with member enrollment response JSON including memberId.'),
        ])
        s.append(sp(8))
        s.append(_two_code(
            'HTTP Request',
            '''POST /api/v1/members/enroll
Content-Type: application/json
x-sfid: SF-0001234567
x-did: DIG-9876543210
x-bp-correlation-id: corr-enroll-001

{
  "firstName": "Jane",
  "lastName": "Doe",
  "email": "jane.doe@bpme.com",
  "phone": "555-1234567",
  "salesforceId": "SF-0001234567",
  "digitalId": "DIG-9876543210",
  "marketingOptIn": true
}''',
            'HTTP Response (200 OK)',
            '''{
  "memberId": "MBR-20240617-00123",
  "salesforceId": "SF-0001234567",
  "loyaltyTier": "BASE",
  "enrollmentDate": "2024-06-17T10:30:00Z",
  "status": "ACTIVE",
  "programId": "BP_LOYALTY_2024"
}'''
        ))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 6 — Add Loyalty Card
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 6: Add Loyalty Card', 'POST /api/v1/loyaltyids'))
        s.append(sp(8))
        s.append(callout_box(
            'Links a new loyalty card (credit card number or loyalty barcode) to an existing member account. '
            'Used when a member adds a new payment card to their BPme App wallet for automatic rewards at the pump.',
            prefix='Purpose:',
            style='navy',
        ))
        s.append(sp(8))
        s += _steps([
            ('HTTP POST /api/v1/loyaltyids',
             'CrudPassThroughInterceptingController.loyaltyids() receives LoyaltyId JSON body '
             'with loyaltyId, memberId, cardType, and isPrimary fields.'),
            ('Header Enrichment',
             'Sets HEADER_RCX_REQUEST_NAME = "addcard". Extracts loyaltyId into LOYALTY_ID header '
             'for downstream channel routing and audit.'),
            ('Validation',
             'LoyaltyOrchestrationAPIsMapper.validateAddCard() validates the LoyaltyId is not blank '
             'and other business rules (format, length). Throws exception on failure.'),
            ('Validation Failure Path',
             'ErrorResponse 400 built and returned. Request + response audit messages sent to '
             'crudCompQueueRequestChannel / crudCompQueueResponseChannel.'),
            ('Buffer Partition Key',
             'LoyaltyOrchestrationAPIsMapper.getBufferPartitionKey() derives Kafka key '
             'from loyaltyId or memberId for ordered Kafka message processing.'),
            ('CrudPassThroughInterceptingGateway → crudPassThroughInterceptingRequestChannel',
             'Message sent with LoyaltyId as payload and enriched applicationHeaders.'),
            ('CrudPassThroughRequestRouter',
             'Routes to crudPassThroughLoyaltyidsInterceptingRequestChannel (not enrollment channel).'),
            ('CrudPassThroughLoyaltyidsInterceptingTransformer',
             'Forwards POST /api/v1/loyaltyids to RCX CRUD API with full LoyaltyId payload '
             'and forwarded headers: x-did, x-bp-correlation-id.'),
            ('RCX CRUD API Response',
             'RCX creates the loyalty ID association and returns AddCardResponse with card details.'),
            ('CompQueue Audit + HTTP Response',
             'Request + response audited via Kafka crudCompQueue channels. Returns 200 OK.'),
        ])
        s.append(sp(8))
        s.append(_code('''POST /api/v1/loyaltyids
Content-Type: application/json
x-sfid: SF-0001234567
x-bp-correlation-id: corr-addcard-002

{
  "loyaltyId": "6043512345678901",
  "memberId": "MBR-20240617-00123",
  "cardType": "CREDIT",
  "isPrimary": true,
  "encryptedCardNumber": "ENC-4111-xxxx-xxxx-1111"
}'''))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 7 — Get Loyalty IDs
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 7: Get Loyalty IDs', 'GET /api/v1/loyaltyids'))
        s.append(sp(8))
        s.append(callout_box(
            'Read-only flow: retrieves all loyalty IDs/cards associated with a member. '
            'Used by the BPme App to display the member\'s wallet. '
            'No CompQueue audit for read operations.',
            prefix='Purpose:',
            style='green',
        ))
        s.append(sp(8))
        s += _steps([
            ('HTTP GET /api/v1/loyaltyids?query=memberId:MBR-001',
             'CrudPassThroughInterceptingController.getLoyaltyIds() receives optional query parameter.'),
            ('Header Enrichment',
             'Sets HEADER_RCX_REQUEST_NAME = "loyaltyIds", X_IS_WRITE_MESSAGE = false (read request), '
             'X_IS_REQUEST_MESSAGE = true.'),
            ('CrudPassThroughInterceptingGateway',
             'Sends query string (or empty string) as payload to crudPassThroughInterceptingRequestChannel.'),
            ('CrudPassThroughRequestRouter',
             'Detects GET method via HTTP_METHOD_TYPE header → routes to '
             'crudPassThroughReadLoyaltyidsInterceptingRequestChannel (dedicated read channel).'),
            ('CrudPassThroughReadLoyaltyidsInterceptingTransformer',
             'Forwards GET /api/v1/loyaltyids?query=... to RCX CRUD API with forwarded headers.'),
            ('HTTP Response',
             'Returns 200 OK with List<LoyaltyId>. No CompQueue audit (read-only).'),
        ])
        s.append(sp(8))
        s.append(_two_code(
            'HTTP Request',
            '''GET /api/v1/loyaltyids?query=memberId:MBR-001
Authorization: Basic ...
x-bp-correlation-id: corr-get-003''',
            'HTTP Response (200 OK)',
            '''[
  {
    "loyaltyId": "6043512345678901",
    "cardType": "CREDIT",
    "isPrimary": true,
    "status": "ACTIVE"
  },
  {
    "loyaltyId": "6043599887766554",
    "cardType": "LOYALTY",
    "isPrimary": false,
    "status": "ACTIVE"
  }
]'''
        ))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 8 — Change FastLink
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 8: Change FastLink', 'POST /api/v1/extapi/loyaltyids/changefastlink'))
        s.append(sp(8))
        s.append(callout_box(
            'A FastLink is a MongoDB record that maps an encrypted credit card to a member\'s loyalty ID. '
            'When a POS swipes a credit card, the middleware looks up FastLink to find the loyalty ID '
            'automatically — no physical loyalty card needed. This flow changes which loyalty ID '
            'is the "primary" (FastLinked) one for a credit card.',
            prefix='What is FastLink?',
        ))
        s.append(sp(6))
        s.append(callout_box(
            'Changes the primary loyalty ID linked to a credit card. '
            'x-sfid (Salesforce ID) header is MANDATORY — missing it returns HTTP 400.',
            prefix='Purpose:',
            style='navy',
        ))
        s.append(sp(8))
        s += _steps([
            ('HTTP POST /api/v1/extapi/loyaltyids/changefastlink',
             'ExtApiController.changeFastLink() receives LoyaltyId JSON with the new loyalty ID.'),
            ('Header Enrichment',
             'Sets HEADER_RCX_REQUEST_NAME = "changefastlink". Extracts loyaltyId into LOYALTY_ID header. '
             'Sets BUFFER_MESSAGE_KEY via LoyaltyOrchestrationAPIsMapper.getBufferPartitionKey().'),
            ('Validation — x-sfid Required',
             'ExtApiLoyaltyIdsChangeFastLinkMapper.validateHeaders() checks x-sfid (Salesforce ID) '
             'is present in the incoming request headers. If missing → throws '
             'CrudPassThroughPreprocessingValidationException with HTTP 400.'),
            ('Validation Failure Path',
             'Build ErrorResponse 400. Send raw request to compQueueRequestChannel for audit. '
             'Send error response to compQueueResponseChannel for audit. Return 400 HTTP response.'),
            ('ExtApiLoyaltyIdsGateway → extApiLoyaltyIdsRequestChannel',
             'Happy path: gateway sends LoyaltyId payload with enriched headers.'),
            ('ExtApiLoyaltyIdsRequestRouter',
             'Reads HEADER_RCX_REQUEST_NAME = "changefastlink" → routes to the changefastlink channel.'),
            ('ExtApiLoyaltyIdsChangeFastLinkTransformer',
             'Calls RCX Client Java SDK to update the FastLink association. '
             'SDK makes the API call to set the new loyalty ID as primary for the card.'),
            ('CompQueue Audit',
             'CompQueueRequestMessageTransformer + CompQueueResponseMessageTransformer '
             'serialize request + response. Published to Kafka COMPQ_TOPIC_NAME.'),
            ('HTTP Response',
             'Returns 200 OK with ActivityResponse confirming the FastLink change.'),
        ])
        s.append(sp(8))
        s.append(_two_code(
            'HTTP Request',
            '''POST /api/v1/extapi/loyaltyids/changefastlink
Content-Type: application/json
x-sfid: SF-0001234567          ← REQUIRED
x-bp-correlation-id: corr-cf-004

{
  "loyaltyId": "6043512345678901",
  "cardNumber": "4111111111111111",
  "memberId": "MBR-20240617-00123"
}''',
            'Validation Failure (400)',
            '''{
  "code": "VALIDATION_ERROR",
  "status": 400,
  "message": "SalesforceId not populated"
}

/* Both request and error response are
   still published to Kafka CompQueue
   for full audit trail */'''
        ))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 9 — Remove FastLink
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 9: Remove FastLink', 'POST /api/v1/extapi/loyaltyids/removefastlink'))
        s.append(sp(8))
        s.append(callout_box(
            'Removes a FastLink association between a credit card and a loyalty ID. '
            'Only allowed if the credit card is linked to MORE THAN ONE member — '
            'otherwise the card would have no loyalty association.',
            prefix='Purpose:',
            style='navy',
        ))
        s.append(sp(8))
        s += _steps([
            ('HTTP POST /api/v1/extapi/loyaltyids/removefastlink',
             'ExtApiController.removeFastLink() receives LoyaltyId JSON.'),
            ('Header Enrichment',
             'Sets HEADER_RCX_REQUEST_NAME = "removefastlink". Loyalty ID and BUFFER_MESSAGE_KEY extracted.'),
            ('Validation',
             'ExtApiLoyaltyIdsRemoveFastLinkMapper.validateHeaders() checks x-sfid is present in headers.'),
            ('Validation Failure Path',
             'If x-sfid missing: HTTP 400 ErrorResponse. Audit messages to compQueueRequestChannel/compQueueResponseChannel.'),
            ('ExtApiLoyaltyIdsGateway → Router → Transformer',
             'ExtApiLoyaltyIdsRemoveFastLinkTransformer calls RCX Client Java SDK to remove FastLink. '
             'SDK enforces business rule: card must be linked to more than 1 member. '
             'Returns HTTP 400 "Card linked to only one member" if only one member exists for the card.'),
            ('CompQueue Audit + HTTP Response',
             'Request + response audited to Kafka CompQueue. Returns 200 on success.'),
        ])
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 10 — Remove Linked CC
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 10: Remove Linked CC', 'POST /api/v1/extapi/loyaltyids/removelinkedCC'))
        s.append(sp(8))
        s.append(callout_box(
            'Deletes a loyalty ID association entirely from a member\'s profile. '
            'More destructive than Remove FastLink — removes the full card-to-member association. '
            'Also triggers a Kafka domain event so downstream systems are notified.',
            prefix='Purpose:',
            style='orange',
        ))
        s.append(sp(8))
        s += _steps([
            ('HTTP POST /api/v1/extapi/loyaltyids/removelinkedCC',
             'ExtApiController.removelinkedCC() receives LoyaltyId JSON.'),
            ('Header Enrichment + Validation',
             'Sets HEADER_RCX_REQUEST_NAME = "removelinkedCC". '
             'ExtApiLoyaltyIdsRemoveLinkedCCMapper.validateHeaders() checks x-sfid is present.'),
            ('Validation Failure Path',
             'HTTP 400 + CompQueue audit messages if x-sfid missing.'),
            ('ExtApiLoyaltyIdsGateway → Router → Transformer',
             'ExtApiLoyaltyIdsRemovelinkedCCTransformer calls RCX SDK to delete the loyalty ID. '
             'Returns 204 No Content on success.'),
            ('Kafka Domain Event',
             'DeleteLoyaltyInstrEventMessageTransformer builds DeleteLoyaltyInstrEventPayload '
             'with loyaltyId and memberId. Published to deleteLoyaltyInstrEventChannel '
             '→ Kafka MIDDLEWARE_EVENTS_KAFKA_TOPIC_NAME.'),
            ('CompQueue Audit + HTTP Response',
             'Request + response audited via CompQueue Kafka. Returns 204 No Content.'),
        ])
        s.append(sp(8))
        s.append(_two_code(
            'HTTP Request',
            '''POST /api/v1/extapi/loyaltyids/removelinkedCC
Content-Type: application/json
x-sfid: SF-0001234567
x-bp-correlation-id: corr-rm-005

{
  "loyaltyId": "6043512345678901",
  "memberId": "MBR-20240617-00123"
}''',
            'Kafka Domain Event Published',
            '''{
  "eventType": "DELETE_LOYALTY_INSTRUMENT",
  "loyaltyId": "6043512345678901",
  "memberId": "MBR-20240617-00123",
  "salesforceId": "SF-0001234567",
  "timestamp": "2024-06-17T10:30:00.000Z"
}
/* Published to MIDDLEWARE_EVENTS_KAFKA_TOPIC_NAME */'''
        ))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 11 — Add Offer
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 11: Add Offer', 'POST /api/v1/extapi/offer'))
        s.append(sp(8))
        s.append(callout_box(
            'Adds a targeted offer/coupon to a member\'s loyalty account. '
            'The request contains a credit card number; the middleware resolves the card to '
            'its FastLink loyalty ID, replaces the card number in the request, and submits '
            'an Add Offer activity to RCX.',
            prefix='Purpose:',
            style='navy',
        ))
        s.append(sp(8))
        s += _steps([
            ('HTTP POST /api/v1/extapi/offer',
             'ExtApiController.addOffer() receives ActivityRequest JSON body with '
             'activityType = "AddOffer", cardNumber, offerId, campaignId, and expiryDate.'),
            ('Header Enrichment',
             'Application headers retrieved from RCXThreadContext. '
             'Request type set to indicate an offer flow.'),
            ('ExtApiLoyaltyIdsGateway → extApiLoyaltyIdsRequestChannel',
             'Gateway sends ActivityRequest with application headers.'),
            ('ExtApiLoyaltyIdsRequestRouter',
             'Routes to offer-specific channel based on request type header.'),
            ('ExtApiOfferTransformer — FastLink MongoDB Lookup',
             'Queries MongoDB FastLinkCardRepository to resolve the credit card number to its loyalty ID. '
             'If no FastLink record found → returns HTTP 400 '
             '"no loyaltyId found for the provided card number".'),
            ('Activity Request Rewrite',
             'Replaces the card number in the ActivityRequest with the resolved loyalty ID. '
             'Builds a complete RCX activity request with the member\'s loyalty ID.'),
            ('RCX SDK — Add Offer Activity',
             'LoyaltyOrchestrationAPIsMapper calls RCX Client Java SDK to submit the '
             'Add Offer activity. SDK calls RCX Activity API to add the offer to the member.'),
            ('CompQueue Audit',
             'Request + response published to Kafka CompQueue via compQueueRequestChannel / compQueueResponseChannel.'),
            ('HTTP Response',
             'Returns 200 OK with ActivityResponse confirming the offer was added.'),
        ])
        s.append(sp(8))
        s.append(_two_code(
            'HTTP Request',
            '''POST /api/v1/extapi/offer
Content-Type: application/json
Authorization: Basic ...
x-bp-correlation-id: corr-offer-006

{
  "activityType": "AddOffer",
  "cardNumber": "4111111111111111",
  "offerId": "OFFER-SUMMER-2024",
  "campaignId": "CAMP-001",
  "expiryDate": "2024-09-30"
}''',
            'FastLink Not Found (400)',
            '''{
  "code": "NOT_FOUND",
  "status": 400,
  "message": "no loyaltyId found for the
              provided card number"
}

/* MongoDB FastLinkCard lookup failed —
   the card is not linked to any
   loyalty ID in this program */'''
        ))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 12 — Rewards Catalog
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 12: Rewards Catalog', 'GET /api/v1/extapi/member/{memberId}/rewardscatalog'))
        s.append(sp(8))
        s.append(callout_box(
            'Returns the full rewards catalog for a member with an isRedeemable flag per item. '
            'Used by the BPme App to display which rewards the member can currently redeem. '
            'Combines RCX catalog data with MongoDB eligibility data.',
            prefix='Purpose:',
            style='green',
        ))
        s.append(sp(8))
        s += _steps([
            ('HTTP GET /api/v1/extapi/member/{memberId}/rewardscatalog',
             'ExtApiController.getRewardsCatalog() receives memberId path variable '
             'and optional txnDate query param.'),
            ('Date Default Logic',
             'If txnDate is blank, DateUtil.getCurrentDateTime(CST_TIMEZONE, DEFAULT_DATE_PATTERN) '
             'provides current CST date as default. Important: rewards eligibility is date-sensitive.'),
            ('RewardCatalogRequest Built',
             'getRewardCatalogRequest() builds RewardCatalogRequest{memberId, txnDate}.'),
            ('Header Enrichment',
             'Sets HEADER_RCX_REQUEST_NAME = "rewardscatalog", HTTP_METHOD_TYPE = GET.'),
            ('ExtApiGateway → extApiRequestChannel',
             'Different gateway than other ExtApi flows — ExtApiGateway (not LoyaltyIds) '
             'since this is a read operation on the member, not a loyalty ID operation.'),
            ('ExtApiRequestRouter',
             'Routes to rewardscatalog-specific channel based on request name header.'),
            ('ExtApiRewardCatalogTransformer — RCX SDK Call',
             'Calls RCX Client Java SDK to fetch rewards catalog for the memberId on txnDate. '
             'Retrieves list of BPRewardPolicy objects from RCX.'),
            ('MongoDB Eligibility Check',
             'For each catalog item, queries RewardEligibleItemsRepository to check '
             'if item is currently eligible based on member balance and program rules.'),
            ('isRedeemable Flag Assignment',
             'ExtApiRewardCatalogMapper.mapCatalogWithRedemptionStatus() sets '
             'isRedeemable=true if member has sufficient points AND item is currently eligible. '
             'isRedeemable=false otherwise.'),
            ('HTTP Response',
             'Returns 200 OK with RewardCatalogResponse list including isRedeemable flags per item. '
             '404 if member not found.'),
        ])
        s.append(sp(8))
        s.append(_code('''// HTTP Response — GET /api/v1/extapi/member/{memberId}/rewardscatalog
{
  "memberId": "MBR-20240617-00123",
  "txnDate": "2024-06-17",
  "rewards": [
    {
      "rewardId": "RWD-FUEL-100",
      "rewardName": "10 cents off per gallon",
      "rewardType": "FUEL_DISCOUNT",
      "pointsRequired": 500,
      "discountAmount": 0.10,
      "isRedeemable": true,    // member has 600 points — eligible
      "expiryDate": "2024-12-31"
    },
    {
      "rewardId": "RWD-STORE-200",
      "rewardName": "$5 off store purchase",
      "rewardType": "NON_FUEL_DISCOUNT",
      "pointsRequired": 1000,
      "discountAmount": 5.00,
      "isRedeemable": false,   // member only has 600 points — not eligible
      "expiryDate": "2024-12-31"
    }
  ]
}'''))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 13 — FastLink Single LID
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 13: FastLink Lookup — Single LID', 'GET /api/v1/fastlink/loyaltyid/{lid}'))
        s.append(sp(8))
        s.append(callout_box(
            'Fetches a single FastLink card record from MongoDB by loyalty ID. '
            'Used by internal flows (Add Offer) and external systems needing card details.',
            prefix='Purpose:',
            style='navy',
        ))
        s.append(sp(8))
        s += _steps([
            ('HTTP GET /api/v1/fastlink/loyaltyid/{lid}',
             'FastlinkController.fetchFastLinkCardByLoyaltyId() receives lid path variable. '
             'Authorization header is required (enforced by Spring Security).'),
            ('Header Enrichment',
             'Sets HEADER_RCX_REQUEST_NAME = "fetchfastlinkbylid". LOYALTY_ID header set.'),
            ('FastlinkGateway → fastlinkRequestChannel',
             'Sends lid string as payload with application headers.'),
            ('FastlinkRequestRouter',
             'Reads request name header → routes to fastlinkRequestSingleLidChannel '
             '(not the multiple-LID or LoyInstr channels).'),
            ('FastlinkSingleLidTransformer → MongoDB',
             'Calls FastLinkCardRepository.findByLoyaltyId(lid). '
             'FastLinkCardMapper converts FastLinkCard entity to FastLinkCardDto.'),
            ('HTTP Response',
             'Returns 200 OK with FastLinkCard JSON. '
             '404 if "Card with loyaltyId {LoyaltyId} does not exist".'),
        ])
        s.append(sp(8))
        s.append(_two_code(
            'HTTP Request',
            '''GET /api/v1/fastlink/loyaltyid/6043512345678901
Authorization: Basic dXNlcjpwYXNz...
x-bp-correlation-id: corr-fl-007''',
            'HTTP Response (200 OK)',
            '''{
  "_id": "doc-abc-123",
  "loyaltyId": "6043512345678901",
  "encryptedCardNumber": "ENC-4111-xxxx-1111",
  "memberId": "MBR-20240617-00123",
  "cardType": "CREDIT",
  "isFastLinked": true,
  "programId": "BP_LOYALTY_2024",
  "createdDate": "2024-01-15T08:00:00Z",
  "updatedDate": "2024-06-17T10:00:00Z"
}'''
        ))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 14 — FastLink Multiple LIDs
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 14: FastLink Lookup — Multiple LIDs', 'POST /api/v1/fastlink/loyaltyid'))
        s.append(sp(8))
        s.append(callout_box(
            'Batch lookup of FastLink cards for a list of loyalty IDs in one MongoDB query. '
            'Empty list returns immediately without hitting MongoDB.',
            prefix='Purpose:',
            style='navy',
        ))
        s.append(sp(8))
        s += _steps([
            ('HTTP POST /api/v1/fastlink/loyaltyid',
             'FastlinkController.fetchFastLinkCardByLoyaltyIds() receives List<String> of loyalty IDs.'),
            ('Empty List Short-Circuit',
             'If the list is empty → immediately returns 200 OK with empty list []. '
             'No downstream Spring Integration processing at all.'),
            ('Header Enrichment',
             'Sets HEADER_RCX_REQUEST_NAME = "fetchfastlinkbylids".'),
            ('FastlinkGateway → fastlinkRequestChannel',
             'Sends List<String> as payload.'),
            ('FastlinkRequestRouter',
             'Routes to fastlinkRequestMultipleLidChannel.'),
            ('FastlinkMultipleLidTransformer → MongoDB',
             'Calls FastLinkCardRepository.findAllByLoyaltyIdIn(loyaltyIds) for a single batch query. '
             'Much more efficient than N individual queries.'),
            ('HTTP Response',
             'Returns 200 OK with List<FastLinkCard>. 404 if no cards found.'),
        ])
        s.append(sp(8))
        s.append(_two_code(
            'HTTP Request',
            '''POST /api/v1/fastlink/loyaltyid
Content-Type: application/json
Authorization: Basic ...

[
  "6043512345678901",
  "6043599887766554",
  "6043500011223344"
]''',
            'HTTP Response (200 OK)',
            '''[
  {
    "loyaltyId": "6043512345678901",
    "memberId": "MBR-001",
    "isFastLinked": true
  },
  {
    "loyaltyId": "6043599887766554",
    "memberId": "MBR-002",
    "isFastLinked": false
  }
  /* loyaltyId 6043500011223344
     not found — omitted from result */
]'''
        ))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 15 — FastLink LoyInstr
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 15: FastLink Lookup — LoyInstr', 'POST /api/v1/fastlink/loyInstr'))
        s.append(sp(8))
        s.append(callout_box(
            'Fetches a FastLink card by loyalty instrument (encrypted card number + instrument type). '
            'Used when the system has the physical card instrument data but not the loyalty ID.',
            prefix='Purpose:',
            style='navy',
        ))
        s.append(sp(8))
        s += _steps([
            ('HTTP POST /api/v1/fastlink/loyInstr',
             'FastlinkController.fetchFastLinkCardByloyInstr() receives FastlinkRequestLoyInstr JSON '
             'with encryptedCardNumber and instrumentType fields.'),
            ('Header Enrichment',
             'Sets HEADER_RCX_REQUEST_NAME = "fetchfastlinkbyloyinstr".'),
            ('FastlinkGateway → fastlinkRequestChannel',
             'Sends FastlinkRequestLoyInstr payload.'),
            ('FastlinkRequestRouter',
             'Routes to fastlinkRequestLoyInstrChannel.'),
            ('FastlinkRequestLoyInstrTransformer → MongoDB',
             'Calls FastLinkCardRepository.findByLoyInstr(encryptedCardNumber, instrumentType). '
             'Returns matching FastLinkCard entity.'),
            ('HTTP Response',
             'Returns 200 OK with FastLinkCard. 404 if "Card with loyInstr does not exist".'),
        ])
        s.append(sp(8))
        s.append(_code('''POST /api/v1/fastlink/loyInstr
Content-Type: application/json
Authorization: Basic ...

{
  "encryptedCardNumber": "ENC-4111-xxxx-xxxx-1111",
  "instrumentType": "VISA",
  "cardType": "CREDIT"
}'''))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 16 — Salesforce Member Update
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 16: Salesforce Member Update', 'POST /api/v1/extapi/salesforce/member'))
        s.append(sp(8))
        s.append(callout_box(
            'Processes member profile update events from Salesforce CRM. '
            'When a Salesforce agent updates a customer\'s profile (name, email, phone, address), '
            'the event is forwarded to synchronize the RCX member record. '
            'The event detail.id is used as the correlation ID for full traceability.',
            prefix='Purpose:',
            style='navy',
        ))
        s.append(sp(8))
        s += _steps([
            ('HTTP POST /api/v1/extapi/salesforce/member',
             'SalesforceEventController.salesforceMemberUpdate() receives SalesforceMemberUpdateEvent '
             'JSON with nested detail.payload containing sfId and updated member fields.'),
            ('Correlation ID Extraction',
             'Extracts memberUpdateRequest.getDetail().getId() as correlationId. '
             'Sets HEADER_RCX_REQUEST_ID, HEADER_X_BP_CORRELATION_ID, and '
             'MDC ThreadContext X_CORRELATION_ID for end-to-end log tracing across all systems.'),
            ('Header Enrichment',
             'Sets HEADER_RCX_REQUEST_NAME = "salesforcememberupdate", X_IS_WRITE_MESSAGE = true.'),
            ('BUFFER_MESSAGE_KEY',
             'Sets Kafka partition key to SalesforceID (sfId from payload.detail.payload.sfId) '
             'for ordered processing — all updates for the same member go to the same partition.'),
            ('SalesforceEventRequestGateway → salesforceEventRequestChannel',
             'Gateway sends SalesforceMemberUpdateEvent as payload.'),
            ('SalesforceRequestRouter',
             'Routes to salesforceMemberUpdateRequestChannel.'),
            ('SalesforceMemberUpdateTransformer',
             'SalesforceMemberUpdateMapper converts SalesforceMemberUpdateEvent to RCX member '
             'update request format. Calls RCX CRUD API to update the member profile record.'),
            ('Error Handling',
             'SalesForceRequestErrorHandler handles processing errors. '
             'Returns HTTP 400 if multiple members found for sfId, or no member found for sfId.'),
            ('HTTP Response',
             'Returns 200 OK (accepted) with HTTP 202 Accepted if async, '
             '400 for validation errors.'),
        ])
        s.append(sp(8))
        s.append(_code('''POST /api/v1/extapi/salesforce/member
Content-Type: application/json
x-bp-correlation-id: SF-EVT-2024-001

{
  "detail": {
    "id": "SF-EVT-2024-001",     // used as correlationId
    "payload": {
      "sfId": "SF-0001234567",    // used as BUFFER_MESSAGE_KEY
      "firstName": "Jane",
      "lastName": "Smith",        // last name changed
      "email": "jane.smith@bpme.com",
      "phone": "555-9999999",
      "address": {
        "street": "123 Main St",
        "city": "Houston",
        "state": "TX",
        "zip": "77001"
      }
    }
  }
}'''))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 17 — CompQueue Audit
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 17: CompQueue Audit Kafka Publishing'))
        s.append(sp(8))
        s.append(callout_box(
            'EVERY write operation publishes both the REQUEST and the RESPONSE to a Kafka '
            'compliance/audit topic (CompQueue). This is a regulatory requirement — '
            'all loyalty transactions must be fully auditable. Even validation failures are audited.',
            prefix='Purpose:',
            style='orange',
        ))
        s.append(sp(8))
        s += _steps([
            ('compQueueRequestChannel or crudCompQueueRequestChannel',
             'When a write request arrives (before calling RCX), the raw request payload is '
             'immediately sent to this channel. Even if validation fails, the request is audited.'),
            ('CompQueueRequestMessageTransformer / CrudCompQueueRequestMessageTransformer',
             'Transforms the request Spring Integration message into CompQueueMessage format: '
             'request name, loyalty ID, sfId, correlation ID, timestamp, request JSON body.'),
            ('Kafka Outbound Channel Adapter',
             'CompQueueIntegrationFlow.compQueueRequestMessageIntegrationFlow() handles the Kafka publish. '
             'Uses KafkaTemplate with topic from compQueueKafkaProperties.getTopicName() = COMPQ_TOPIC_NAME env var.'),
            ('Kafka Partitioning — KafkaProducerPartitioner',
             'Custom KafkaProducerPartitioner assigns partition based on BUFFER_MESSAGE_KEY header. '
             'loyaltyId or sfId → all messages for the same member go to the same partition → ordered processing.'),
            ('compQueueResponseChannel or crudCompQueueResponseChannel',
             'After the downstream RCX call completes (success or failure), '
             'the response (ResponseEntity) is sent to this channel.'),
            ('CompQueueResponseMessageTransformer',
             'Transforms the HTTP ResponseEntity into a CompQueueMessage for the audit response record. '
             'Includes HTTP status code and response body.'),
            ('Kafka Outbound (Response)',
             'Publishes the response audit record to the same COMPQ_TOPIC_NAME Kafka topic.'),
            ('Error Handling',
             'compQueueErrorChannel / crudCompQueueErrorChannel catches Kafka publishing failures. '
             'Logs at ERROR level. Failed Kafka publishes do NOT fail the main business request.'),
        ])
        s.append(sp(8))
        s.append(_two_code(
            'CompQueue Request Message',
            '''{
  "messageType": "REQUEST",
  "requestName": "changefastlink",
  "loyaltyId": "6043512345678901",
  "salesforceId": "SF-0001234567",
  "correlationId": "corr-cf-004",
  "timestamp": "2024-06-17T10:30:00.000Z",
  "programId": "BP_LOYALTY_2024",
  "payload": {
    "loyaltyId": "6043512345678901",
    "memberId": "MBR-20240617-00123"
  }
}''',
            'CompQueue Response Message',
            '''{
  "messageType": "RESPONSE",
  "requestName": "changefastlink",
  "loyaltyId": "6043512345678901",
  "correlationId": "corr-cf-004",
  "timestamp": "2024-06-17T10:30:01.234Z",
  "httpStatus": 200,
  "response": {
    "activityId": "ACT-20240617-001",
    "status": "SUCCESS",
    "message": "FastLink changed"
  }
}'''
        ))
        s.append(sp(8))
        s.append(section_header('CompQueue — Which Flows Produce Audit Messages'))
        s.append(sp(6))
        audit_rows = [
            ['Flow', 'Request Channel', 'Response Channel'],
            ['Change FastLink', 'compQueueRequestChannel', 'compQueueResponseChannel'],
            ['Remove FastLink', 'compQueueRequestChannel', 'compQueueResponseChannel'],
            ['Remove Linked CC', 'compQueueRequestChannel', 'compQueueResponseChannel'],
            ['Add Offer', 'compQueueRequestChannel', 'compQueueResponseChannel'],
            ['Member Enrollment', 'crudCompQueueRequestChannel', 'crudCompQueueResponseChannel'],
            ['Add Loyalty Card', 'crudCompQueueRequestChannel', 'crudCompQueueResponseChannel'],
            ['POS GetRewards', 'compQueueRequestChannel', 'compQueueResponseChannel'],
            ['POS FinalizeRewards', 'compQueueRequestChannel', 'compQueueResponseChannel'],
            ['POS CancelTransaction', 'compQueueRequestChannel', 'compQueueResponseChannel'],
            ['POS ReverseTransaction', 'compQueueRequestChannel', 'compQueueResponseChannel'],
            ['POS EndPeriod', 'compQueueRequestChannel', 'compQueueResponseChannel'],
        ]
        s.append(_tbl(audit_rows, [CW*0.25, CW*0.375, CW*0.375], header_color=C_ORANGE))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW 18 — Middleware Events
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Flow 18: Middleware Event Kafka Publishing'))
        s.append(sp(8))
        s.append(callout_box(
            'Publishes domain events (not audit) to Kafka for downstream consumers. '
            'Three event types on separate topics: Delete Loyalty Instrument, Non-Member activity, '
            'and POS Transaction (FinalizeRewards completion).',
            prefix='Purpose:',
            style='navy',
        ))
        s.append(sp(8))

        event_rows = [
            ['Event Type', 'Trigger Flow', 'Channel', 'Kafka Topic Env Var', 'Message Key'],
            ['Delete Loyalty Instrument', 'Flow 10 — Remove Linked CC', 'deleteLoyaltyInstrEventChannel', 'MIDDLEWARE_EVENTS_KAFKA_TOPIC_NAME', 'loyaltyId'],
            ['Non-Member Activity', 'POS GetRewards — no member found', 'nonMembersChannel', 'NON_MEMBERS_TOPIC_NAME', 'loyaltyId'],
            ['POS Transaction Event', 'Flow 2 — POS FinalizeRewards', 'posTransactionsChannel', 'POS_TRANSACTIONS_TOPIC_NAME', 'transactionId'],
        ]
        s.append(_tbl(event_rows, [CW*0.20, CW*0.22, CW*0.22, CW*0.22, CW*0.14], header_color=C_TEAL_DARK))
        s.append(sp(10))

        s.append(section_header('POS Transaction Event — Kafka Message Example'))
        s.append(sp(6))
        s.append(_code('''{
  "eventType": "POS_FINALIZE_REWARDS",
  "siteId": "SITE-0042",
  "transactionId": "TXN-2024-002",
  "businessDay": "2024-06-17",
  "loyaltyId": "6043512345678901",
  "memberId": "MBR-20240617-00123",
  "fuelDiscountApplied": 0.10,       // cents off per gallon
  "gallonsPurchased": 10.5,
  "totalSavings": 1.05,              // 10.5 * 0.10 = $1.05
  "krogerDiscountDetails": {
    "groceryRewardApplied": 0.05,
    "groceryRewardTotalAmount": 0.525
  },
  "timestamp": "2024-06-17T14:22:33.000Z"
}'''))
        s.append(sp(8))
        s.append(callout_box(
            'Non-member events can be disabled via NON_MEMBERS_KAFKA_DISABLED=true env var. '
            'The NonMembersMessageTransformer checks this flag before publishing. '
            'This is useful in test environments to avoid noise in the non-members topic.',
            prefix='Non-Members Feature Flag:',
            style='yellow',
        ))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # ERROR HANDLING
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Error Handling — Per-Flow Error Handlers'))
        s.append(sp(8))
        s.append(callout_box(
            'Two error categories:\n'
            '1. Validation errors (pre-processing in controllers): caught before Spring Integration, '
            'return 400 HTTP with ErrorResponse JSON + CompQueue audit.\n'
            '2. Processing errors (in integration flows): caught in error handler classes '
            'on dedicated error channels, log at ERROR level, return XML or JSON error response.',
            prefix='Error Handling Strategy:',
            style='orange',
        ))
        s.append(sp(8))
        err_rows = [
            ['Error Handler Class', 'Flow', 'Error Channel', 'Response Action'],
            ['CrudPassThroughRequestErrorHandler', 'All CRUD flows', 'crudPassThroughInterceptingErrorChannel', 'Log + return HTTP 500 JSON'],
            ['SalesForceRequestErrorHandler', 'Salesforce member update', 'salesforceEventErrorChannel', 'Log + return HTTP 400/500 JSON'],
            ['TcpInboundRequestErrorHandler', 'All TCP (POS) flows', 'tcpInboundErrorChannel', 'Log + return Connexus error XML'],
            ['GetRewardsRequestPayloadErrorHandler (v1/v3)', 'POS GetRewards', 'getRewardsErrorChannel', 'Return Connexus error XML with error code'],
            ['FinalizeRewardsRequestPayloadErrorHandler (v1/v3)', 'POS FinalizeRewards', 'finalizeRewardsErrorChannel', 'Return Connexus error XML'],
            ['GetLoyaltyOnlineStatusPayloadErrorHandler (v1/v3)', 'POS GetLoyaltyOnlineStatus', 'getLoyaltyOnlineStatusErrorChannel', 'Return Connexus error XML'],
            ['JaxbRequestErrorHandlerFactory', 'All POS XML flows', 'jaxbErrorChannel', 'Factory — creates versioned error handlers per protocol version'],
            ['TcpConnectionEventErrorHandler', 'TCP connection events', 'tcpConnectionEventErrorChannel', 'Log TCP connect/disconnect errors'],
            ['ExtApiLoyaltyIdsErrorChannelHandler', 'ExtApi LoyaltyIds flows', 'extApiLoyaltyIdsErrorChannel', 'Log + return HTTP 500 JSON'],
        ]
        s.append(_tbl(err_rows, [CW*0.27, CW*0.18, CW*0.25, CW*0.30]))
        s.append(sp(10))

        s.append(section_header('POS Error Response Example'))
        s.append(sp(6))
        s.append(_code('''<?xml version="1.0" encoding="UTF-8"?>
<GetRewardsResponse xmlns="http://pcats.schema.naxml.loyalty.v01">
  <ResponseHeader>
    <RequestId>TXN-2024-ERR-001</RequestId>
    <ResponseCode>1653</ResponseCode>   <!-- ERROR_CODE_INVALID_LOYALTYID -->
    <ResponseDesc>Invalid Loyalty ID</ResponseDesc>
  </ResponseHeader>
</GetRewardsResponse>

// REST API error response
{
  "code": "VALIDATION_ERROR",
  "status": 400,
  "message": "SalesforceId not populated"
}'''))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # CONFIGURATION REFERENCE
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Configuration Reference'))
        s.append(sp(8))

        s.append(section_header('Server & Network Properties'))
        s.append(sp(6))
        net_rows = [
            ['Property', 'Env Variable', 'Default', 'Description'],
            ['server.port', 'SERVER_PORT', '9042', 'HTTP REST server port'],
            ['middleware.tcpPort', 'TCP_PORT', '9998', 'Connexus POS TCP listener port'],
            ['server.tomcat.max-threads', 'TOMCAT_MAX_THREADS', '200', 'Tomcat HTTP thread pool size'],
            ['rest.httpClientPerRoutePoolSize', '—', '1000', 'HTTP connection pool per route'],
            ['rest.httpClientConnectTimeout', '—', '10000', 'HTTP connect timeout (ms)'],
            ['rest.httpClientReadTimeout', '—', '30000', 'HTTP read timeout (ms)'],
            ['kroger.connection.connection-timeout', '—', '7000', 'Kroger API connect timeout (ms)'],
            ['kroger.connection.read-timeout', '—', '7000', 'Kroger API read timeout (ms)'],
        ]
        s.append(_tbl(net_rows, [CW*0.30, CW*0.22, CW*0.13, CW*0.35]))
        s.append(sp(8))

        s.append(section_header('Connexus POS Protocol Settings'))
        s.append(sp(6))
        pos_rows = [
            ['Property', 'Env Variable', 'Default', 'Description'],
            ['conexxus.pos-loyalty-interface-version', '—', '1.1', 'Default POS protocol version'],
            ['conexxus.vendor-name', '—', 'ReactorCX', 'Vendor name in POS XML responses'],
            ['conexxus.reward-limit', 'REWARD_LIMIT', '999.0', 'Max reward amount per transaction'],
            ['conexxus.reward-receipt-desc-short', 'REWARD_RECEIPT_DESC_SHORT', 'BPme Rewards', 'Short receipt text'],
            ['conexxus.reward-receipt-desc-long', 'REWARD_RECEIPT_DESC_LONG', 'BPme REWARDS', 'Long receipt text'],
            ['conexxus.prompting.response-timeout', '—', '30', 'POS prompt timeout (seconds)'],
            ['conexxus.prompting.reward-text-short', '—', 'USE %d PTS for $%s?', 'Short prompt template'],
            ['conexxus.prompting.reward-text-long', '—', 'USE %d POINTS for $%s? (Y/N)', 'Long prompt template'],
            ['middleware.kroger.enabled', 'KROGER_ENABLED', 'true', 'Enable Kroger external loyalty host'],
            ['middleware.use-loyalty-id-dual-factor-attribution', '—', 'true', 'Enable dual-factor loyalty ID attribution'],
        ]
        s.append(_tbl(pos_rows, [CW*0.30, CW*0.22, CW*0.20, CW*0.28], header_color=C_TEAL_DARK))
        s.append(sp(8))

        s.append(section_header('RCX API & CRUD Credentials'))
        s.append(sp(6))
        rcx_rows = [
            ['Property', 'Env Variable', 'Description'],
            ['rcx.baseUrl', 'RCX_BASEURL', 'RCX Platform base URL (shared with CRUD API)'],
            ['rcx.path', 'RCX_BASE_PATH', 'RCX API path prefix (default: /api/v1/)'],
            ['rcx.username', 'RCX_USERNAME', 'RCX SDK authentication username'],
            ['rcx.password', 'RCX_PASSWORD', 'RCX SDK authentication password'],
            ['crud.crudUsername', 'RCX_CRUD_USERNAME', 'RCX CRUD API username'],
            ['crud.crudPassword', 'RCX_CRUD_PASSWORD', 'RCX CRUD API password'],
            ['crud.crudTokenRefresh', 'RCX_CRUD_REFRESH_TOKEN_SCHEDULER_MILLIS', 'Token refresh interval (default 6 hours = 21600000ms)'],
            ['middleware.programId', 'PROGRAM_ID', 'BP loyalty program ID for all RCX calls'],
            ['middleware.userId', 'USER_ID', 'Middleware service user ID for all RCX calls'],
            ['crud.forward-headers', '—', 'x-did, x-bp-correlation-id — forwarded to RCX CRUD API'],
        ]
        s.append(_tbl(rcx_rows, [CW*0.27, CW*0.27, CW*0.46], header_color=C_PURPLE))
        s.append(sp(8))

        s.append(section_header('Kafka Topics & Environment Variables'))
        s.append(sp(6))
        kafka_rows = [
            ['Env Variable', 'Description'],
            ['KAFKA_ADDRESS', 'Kafka bootstrap servers (comma-separated broker list)'],
            ['COMPQ_TOPIC_NAME', 'CompQueue audit topic — receives both request and response audit messages'],
            ['MIDDLEWARE_EVENTS_KAFKA_TOPIC_NAME', 'Domain events topic (delete loyalty instrument events)'],
            ['NON_MEMBERS_TOPIC_NAME', 'Non-member POS activity events topic'],
            ['NON_MEMBERS_KAFKA_DISABLED', 'true/false — disable non-members publishing (useful in test envs)'],
            ['POS_TRANSACTIONS_TOPIC_NAME', 'POS FinalizeRewards transaction events topic'],
            ['KAFKA_SECURITY_PROTOCOL', 'SSL or PLAINTEXT'],
            ['KAFKA_TRUSTSTORE_LOCATION', 'Kafka TLS truststore file path'],
            ['KAFKA_TRUSTSTORE_PASSWORD', 'Kafka TLS truststore password'],
            ['KAFKA_KEYSTORE_LOCATION', 'Kafka TLS keystore file path'],
            ['KAFKA_KEYSTORE_PASSWORD', 'Kafka TLS keystore password'],
        ]
        s.append(_tbl(kafka_rows, [CW*0.42, CW*0.58], header_color=C_ORANGE))
        s.append(sp(10))

        # ════════════════════════════════════════════════
        # FLOW SUMMARY TABLE
        # ════════════════════════════════════════════════
        s.append(PageBreak())
        s.append(section_header('Complete Flow Summary', 'All 18 flows at a glance'))
        s.append(sp(8))
        summary = [
            ['#', 'Flow Name', 'Entry Point', 'Integration Channel', 'Kafka Audit'],
            ['1', 'POS GetRewards', 'TCP:9998 XML', 'requestInChannel → getRewardsRequestPayloadChannel', 'CompQueue'],
            ['2', 'POS FinalizeRewards', 'TCP:9998 XML', 'requestInChannel → finalizeRewardsRequestPayloadChannel', 'CompQueue + posTransactions'],
            ['3', 'POS CancelTransaction', 'TCP:9998 XML', 'requestInChannel → cancelTransactionRequestPayloadChannel', 'CompQueue'],
            ['4', 'POS ReverseTransaction', 'TCP:9998 XML', 'requestInChannel → reverseTransactionRequestPayloadChannel', 'CompQueue'],
            ['5', 'POS EndPeriod', 'TCP:9998 XML', 'requestInChannel → endPeriodRequestPayloadChannel', 'CompQueue'],
            ['6', 'POS GetLoyaltyStatus', 'TCP:9998 XML', 'requestInChannel → getLoyaltyOnlineStatusPayloadChannel', 'CompQueue'],
            ['7', 'Member Enrollment', 'POST /members/enroll', 'CrudPassThroughInterceptingGateway → enrollmentChannel', 'crudCompQueue'],
            ['8', 'Add Loyalty Card', 'POST /loyaltyids', 'CrudPassThroughInterceptingGateway → loyaltyidsChannel', 'crudCompQueue'],
            ['9', 'Get Loyalty IDs', 'GET /loyaltyids', 'CrudPassThroughInterceptingGateway → readLoyaltyidsChannel', 'None (read)'],
            ['10', 'Change FastLink', 'POST /extapi/loyaltyids/changefastlink', 'ExtApiLoyaltyIdsGateway → changefastlinkChannel', 'CompQueue'],
            ['11', 'Remove FastLink', 'POST /extapi/loyaltyids/removefastlink', 'ExtApiLoyaltyIdsGateway → removefastlinkChannel', 'CompQueue'],
            ['12', 'Remove Linked CC', 'POST /extapi/loyaltyids/removelinkedCC', 'ExtApiLoyaltyIdsGateway → removelinkedCCChannel', 'CompQueue + events'],
            ['13', 'Add Offer', 'POST /extapi/offer', 'ExtApiLoyaltyIdsGateway → offerChannel', 'CompQueue'],
            ['14', 'Rewards Catalog', 'GET /extapi/member/{id}/rewardscatalog', 'ExtApiGateway → rewardscatalogChannel', 'None (read)'],
            ['15', 'FastLink Single LID', 'GET /fastlink/loyaltyid/{lid}', 'FastlinkGateway → fastlinkRequestSingleLidChannel', 'None'],
            ['16', 'FastLink Multi LIDs', 'POST /fastlink/loyaltyid', 'FastlinkGateway → fastlinkRequestMultipleLidChannel', 'None'],
            ['17', 'FastLink LoyInstr', 'POST /fastlink/loyInstr', 'FastlinkGateway → fastlinkRequestLoyInstrChannel', 'None'],
            ['18', 'Salesforce Member Update', 'POST /extapi/salesforce/member', 'SalesforceEventRequestGateway → salesforceMemberUpdateRequestChannel', 'None'],
        ]
        s.append(_tbl(summary, [0.5*cm, CW*0.16, CW*0.20, CW*0.40, CW*0.16]))
        s.append(sp(10))

        s.append(callout_box(
            'rcx-bp-middleware is the intelligence layer between the physical BP fuel station network '
            'and the digital BP loyalty platform. It handles 18 distinct flows spanning POS XML protocols, '
            'mobile app REST APIs, Salesforce CRM events, and external partner systems — all while '
            'maintaining a complete audit trail in Kafka and ensuring every loyalty transaction is '
            'processed in order via partitioned message queues. The architecture uses Spring Integration '
            'DSL to provide a clean, testable separation between entry points (controllers), '
            'routing logic (routers), and business logic (transformers).',
            prefix='Summary for Management:',
        ))

        return s


if __name__ == '__main__':
    doc = BpMiddlewarePdfDoc(OUTPUT, SERVICE)
    doc.build()
