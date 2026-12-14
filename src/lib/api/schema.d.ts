export interface paths {
    "/api/addresses/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["addresses_list"];
        put?: never;
        post: operations["addresses_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/addresses/{id}/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["addresses_retrieve"];
        put?: never;
        post?: never;
        delete: operations["addresses_destroy"];
        options?: never;
        head?: never;
        patch: operations["addresses_partial_update"];
        trace?: never;
    };
    "/api/auth/login/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["auth_login_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/login/verify/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["auth_login_verify_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/logout/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * @description Takes a token and blacklists it. Must be used with the
         *     `rest_framework_simplejwt.token_blacklist` app installed.
         */
        post: operations["auth_logout_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/signup/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["auth_signup_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/signup/verify/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["auth_signup_verify_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/token/refresh/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * @description Takes a refresh type JSON web token and returns an access type JSON web
         *     token if the refresh token is valid.
         */
        post: operations["auth_token_refresh_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/cart/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["cart_retrieve"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/cart/items/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["cart_items_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/cart/items/{id}/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["cart_items_destroy"];
        options?: never;
        head?: never;
        patch: operations["cart_items_partial_update"];
        trace?: never;
    };
    "/api/categories/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["categories_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/checkout/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["checkout_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/conversations/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["conversations_list"];
        put?: never;
        post: operations["conversations_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/conversations/{conversation_pk}/messages/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["conversations_messages_list"];
        put?: never;
        post: operations["conversations_messages_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/conversations/{conversation_pk}/read/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["conversations_read_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/conversations/{id}/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["conversations_retrieve"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/listings/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listings_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/listings/{id}/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listings_retrieve"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/my-listings/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["my_listings_list"];
        put?: never;
        post: operations["my_listings_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/my-listings/{listing_pk}/images/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["my_listings_images_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/my-listings/{listing_pk}/images/{id}/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["my_listings_images_destroy"];
        options?: never;
        head?: never;
        patch: operations["my_listings_images_partial_update"];
        trace?: never;
    };
    "/api/my-listings/{id}/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["my_listings_retrieve"];
        put?: never;
        post?: never;
        delete: operations["my_listings_destroy"];
        options?: never;
        head?: never;
        patch: operations["my_listings_partial_update"];
        trace?: never;
    };
    "/api/notifications/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/notifications/{id}/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["notifications_partial_update"];
        trace?: never;
    };
    "/api/notifications/mark-all-read/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["notifications_mark_all_read_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/notifications/unread-count/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_unread_count_retrieve"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orders/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["orders_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orders/{order_pk}/review/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["orders_review_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/orders/{id}/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["orders_retrieve"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["orders_partial_update"];
        trace?: never;
    };
    "/api/sales/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["sales_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sales/{id}/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["sales_retrieve"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["sales_partial_update"];
        trace?: never;
    };
    "/api/users/{username}/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["users_retrieve"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/{username}/reviews/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["users_reviews_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/me/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["users_me_retrieve"];
        put?: never;
        post?: never;
        delete: operations["users_me_destroy"];
        options?: never;
        head?: never;
        patch: operations["users_me_partial_update"];
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        ActiveUserTokenRefresh: {
            refresh: string;
            readonly access: string;
        };
        ActiveUserTokenRefreshRequest: {
            refresh: string;
        };
        Address: {
            readonly id: number;
            full_name: string;
            phone_number: string;
            line1: string;
            line2?: string;
            city: string;
            state?: string;
            postal_code?: string;
            country: components["schemas"]["CountryEnum"];
            is_default?: boolean;
        };
        AddressRequest: {
            full_name: string;
            phone_number: string;
            line1: string;
            line2?: string;
            city: string;
            state?: string;
            postal_code?: string;
            country: components["schemas"]["CountryEnum"];
            is_default?: boolean;
        };
        /** @enum {unknown} */
        BlankEnum: "";
        BuyerOrder: {
            readonly id: number;
            status: components["schemas"]["OrderStatusEnum"];
            /** Format: decimal */
            readonly total_amount: string;
            readonly buyer: components["schemas"]["ListingSeller"];
            readonly seller: components["schemas"]["ListingSeller"];
            readonly items: components["schemas"]["OrderItem"][];
            /** Format: date-time */
            readonly created_at: string;
            readonly shipping_address: components["schemas"]["ShippingAddress"];
            readonly payment: components["schemas"]["Payment"];
            readonly status_history: components["schemas"]["OrderStatusHistory"][];
            readonly review: components["schemas"]["OrderReview"] | null;
        };
        CardRequest: {
            number: string;
            exp_month: number;
            exp_year: number;
            cvc: string;
        };
        Cart: {
            readonly sellers: components["schemas"]["SellerCart"][];
            /** Format: decimal */
            readonly total: string;
            readonly item_count: number;
        };
        CartItem: {
            readonly id: number;
            readonly listing: components["schemas"]["CartListing"];
            quantity: number;
            /** Format: decimal */
            readonly subtotal: string;
            readonly is_available: boolean;
            readonly unavailable_reason: (components["schemas"]["CartUnavailableReasonEnum"] | components["schemas"]["NullEnum"]) | null;
        };
        CartItemCreate: {
            readonly id: number;
            listing: number;
            /** @default 1 */
            quantity: number;
        };
        CartItemCreateRequest: {
            listing: number;
            /** @default 1 */
            quantity: number;
        };
        CartListing: {
            readonly id: number;
            readonly title: string;
            /** Format: decimal */
            readonly price: string;
            readonly status: components["schemas"]["ListingStatusEnum"];
            /** Format: uri */
            readonly cover_image: string;
            available_quantity: number;
        };
        CartListingRequest: {
            available_quantity: number;
        };
        /**
         * @description * `unavailable` - Unavailable
         *     * `sold_out` - Sold out
         *     * `not_enough_stock` - Not enough stock
         * @enum {string}
         */
        CartUnavailableReasonEnum: "unavailable" | "sold_out" | "not_enough_stock";
        Category: {
            name: string;
            slug: string;
        };
        CheckoutRequest: {
            address: number;
            payment_method: components["schemas"]["PaymentMethodEnum"];
            card?: components["schemas"]["CardRequest"];
            /** Format: decimal */
            expected_total: string;
        };
        CheckoutResponse: {
            readonly orders: components["schemas"]["OrderDetail"][];
        };
        /**
         * @description * `new` - New
         *     * `used` - Used
         * @enum {string}
         */
        ConditionEnum: "new" | "used";
        Conversation: {
            readonly id: number;
            readonly listing: components["schemas"]["ListingSummary"];
            readonly buyer: components["schemas"]["ListingSeller"];
            readonly seller: components["schemas"]["ListingSeller"];
            readonly last_message: components["schemas"]["LastMessage"];
            readonly unread_count: number;
        };
        ConversationStartRequest: {
            listing: number;
            body: string;
        };
        /**
         * @description * `AF` - Afghanistan
         *     * `AX` - Åland Islands
         *     * `AL` - Albania
         *     * `DZ` - Algeria
         *     * `AS` - American Samoa
         *     * `AD` - Andorra
         *     * `AO` - Angola
         *     * `AI` - Anguilla
         *     * `AQ` - Antarctica
         *     * `AG` - Antigua and Barbuda
         *     * `AR` - Argentina
         *     * `AM` - Armenia
         *     * `AW` - Aruba
         *     * `AU` - Australia
         *     * `AT` - Austria
         *     * `AZ` - Azerbaijan
         *     * `BS` - Bahamas (The)
         *     * `BH` - Bahrain
         *     * `BD` - Bangladesh
         *     * `BB` - Barbados
         *     * `BY` - Belarus
         *     * `BE` - Belgium
         *     * `BZ` - Belize
         *     * `BJ` - Benin
         *     * `BM` - Bermuda
         *     * `BT` - Bhutan
         *     * `BO` - Bolivia
         *     * `BQ` - Bonaire, Sint Eustatius and Saba
         *     * `BA` - Bosnia and Herzegovina
         *     * `BW` - Botswana
         *     * `BV` - Bouvet Island
         *     * `BR` - Brazil
         *     * `IO` - British Indian Ocean Territory
         *     * `BN` - Brunei
         *     * `BG` - Bulgaria
         *     * `BF` - Burkina Faso
         *     * `BI` - Burundi
         *     * `CV` - Cabo Verde
         *     * `KH` - Cambodia
         *     * `CM` - Cameroon
         *     * `CA` - Canada
         *     * `KY` - Cayman Islands
         *     * `CF` - Central African Republic
         *     * `TD` - Chad
         *     * `CL` - Chile
         *     * `CN` - China
         *     * `CX` - Christmas Island
         *     * `CC` - Cocos (Keeling) Islands
         *     * `CO` - Colombia
         *     * `KM` - Comoros
         *     * `CG` - Congo
         *     * `CK` - Cook Islands
         *     * `CR` - Costa Rica
         *     * `CI` - Côte d'Ivoire
         *     * `HR` - Croatia
         *     * `CU` - Cuba
         *     * `CW` - Curaçao
         *     * `CY` - Cyprus
         *     * `CZ` - Czechia
         *     * `CD` - Democratic Republic of the Congo
         *     * `DK` - Denmark
         *     * `DJ` - Djibouti
         *     * `DM` - Dominica
         *     * `DO` - Dominican Republic
         *     * `EC` - Ecuador
         *     * `EG` - Egypt
         *     * `SV` - El Salvador
         *     * `GQ` - Equatorial Guinea
         *     * `ER` - Eritrea
         *     * `EE` - Estonia
         *     * `SZ` - Eswatini
         *     * `ET` - Ethiopia
         *     * `FK` - Falkland Islands (Malvinas)
         *     * `FO` - Faroe Islands
         *     * `FJ` - Fiji
         *     * `FI` - Finland
         *     * `FR` - France
         *     * `GF` - French Guiana
         *     * `PF` - French Polynesia
         *     * `TF` - French Southern Territories
         *     * `GA` - Gabon
         *     * `GM` - Gambia
         *     * `GE` - Georgia
         *     * `DE` - Germany
         *     * `GH` - Ghana
         *     * `GI` - Gibraltar
         *     * `GR` - Greece
         *     * `GL` - Greenland
         *     * `GD` - Grenada
         *     * `GP` - Guadeloupe
         *     * `GU` - Guam
         *     * `GT` - Guatemala
         *     * `GG` - Guernsey
         *     * `GN` - Guinea
         *     * `GW` - Guinea-Bissau
         *     * `GY` - Guyana
         *     * `HT` - Haiti
         *     * `HM` - Heard Island and McDonald Islands
         *     * `HN` - Honduras
         *     * `HK` - Hong Kong
         *     * `HU` - Hungary
         *     * `IS` - Iceland
         *     * `IN` - India
         *     * `ID` - Indonesia
         *     * `IR` - Iran
         *     * `IQ` - Iraq
         *     * `IE` - Ireland
         *     * `IM` - Isle of Man
         *     * `IL` - Israel
         *     * `IT` - Italy
         *     * `JM` - Jamaica
         *     * `JP` - Japan
         *     * `JE` - Jersey
         *     * `JO` - Jordan
         *     * `KZ` - Kazakhstan
         *     * `KE` - Kenya
         *     * `KI` - Kiribati
         *     * `KW` - Kuwait
         *     * `KG` - Kyrgyzstan
         *     * `LA` - Laos
         *     * `LV` - Latvia
         *     * `LB` - Lebanon
         *     * `LS` - Lesotho
         *     * `LR` - Liberia
         *     * `LY` - Libya
         *     * `LI` - Liechtenstein
         *     * `LT` - Lithuania
         *     * `LU` - Luxembourg
         *     * `MO` - Macao
         *     * `MG` - Madagascar
         *     * `MW` - Malawi
         *     * `MY` - Malaysia
         *     * `MV` - Maldives
         *     * `ML` - Mali
         *     * `MT` - Malta
         *     * `MH` - Marshall Islands
         *     * `MQ` - Martinique
         *     * `MR` - Mauritania
         *     * `MU` - Mauritius
         *     * `YT` - Mayotte
         *     * `MX` - Mexico
         *     * `FM` - Micronesia
         *     * `MD` - Moldova
         *     * `MC` - Monaco
         *     * `MN` - Mongolia
         *     * `ME` - Montenegro
         *     * `MS` - Montserrat
         *     * `MA` - Morocco
         *     * `MZ` - Mozambique
         *     * `MM` - Myanmar
         *     * `NA` - Namibia
         *     * `NR` - Naoero
         *     * `NP` - Nepal
         *     * `NL` - Netherlands
         *     * `NC` - New Caledonia
         *     * `NZ` - New Zealand
         *     * `NI` - Nicaragua
         *     * `NE` - Niger
         *     * `NG` - Nigeria
         *     * `NU` - Niue
         *     * `NF` - Norfolk Island
         *     * `KP` - North Korea
         *     * `MK` - North Macedonia
         *     * `MP` - Northern Mariana Islands
         *     * `NO` - Norway
         *     * `OM` - Oman
         *     * `PK` - Pakistan
         *     * `PW` - Palau
         *     * `PS` - Palestine
         *     * `PA` - Panama
         *     * `PG` - Papua New Guinea
         *     * `PY` - Paraguay
         *     * `PE` - Peru
         *     * `PH` - Philippines
         *     * `PN` - Pitcairn
         *     * `PL` - Poland
         *     * `PT` - Portugal
         *     * `PR` - Puerto Rico
         *     * `QA` - Qatar
         *     * `RE` - Réunion
         *     * `RO` - Romania
         *     * `RU` - Russia
         *     * `RW` - Rwanda
         *     * `BL` - Saint Barthélemy
         *     * `SH` - Saint Helena
         *     * `KN` - Saint Kitts and Nevis
         *     * `LC` - Saint Lucia
         *     * `MF` - Saint Martin (French part)
         *     * `PM` - Saint Pierre and Miquelon
         *     * `VC` - Saint Vincent and the Grenadines
         *     * `WS` - Samoa
         *     * `SM` - San Marino
         *     * `ST` - Sao Tome and Principe
         *     * `SA` - Saudi Arabia
         *     * `SN` - Senegal
         *     * `RS` - Serbia
         *     * `SC` - Seychelles
         *     * `SL` - Sierra Leone
         *     * `SG` - Singapore
         *     * `SX` - Sint Maarten (Dutch part)
         *     * `SK` - Slovakia
         *     * `SI` - Slovenia
         *     * `SB` - Solomon Islands
         *     * `SO` - Somalia
         *     * `ZA` - South Africa
         *     * `GS` - South Georgia
         *     * `KR` - South Korea
         *     * `SS` - South Sudan
         *     * `ES` - Spain
         *     * `LK` - Sri Lanka
         *     * `SD` - Sudan
         *     * `SR` - Suriname
         *     * `SJ` - Svalbard and Jan Mayen
         *     * `SE` - Sweden
         *     * `CH` - Switzerland
         *     * `SY` - Syria
         *     * `TW` - Taiwan
         *     * `TJ` - Tajikistan
         *     * `TZ` - Tanzania
         *     * `TH` - Thailand
         *     * `TL` - Timor-Leste
         *     * `TG` - Togo
         *     * `TK` - Tokelau
         *     * `TO` - Tonga
         *     * `TT` - Trinidad and Tobago
         *     * `TN` - Tunisia
         *     * `TR` - Türkiye
         *     * `TM` - Turkmenistan
         *     * `TC` - Turks and Caicos Islands
         *     * `TV` - Tuvalu
         *     * `UG` - Uganda
         *     * `UA` - Ukraine
         *     * `AE` - United Arab Emirates
         *     * `GB` - United Kingdom
         *     * `UM` - United States Minor Outlying Islands
         *     * `US` - United States of America
         *     * `UY` - Uruguay
         *     * `UZ` - Uzbekistan
         *     * `VU` - Vanuatu
         *     * `VA` - Vatican City
         *     * `VE` - Venezuela
         *     * `VN` - Vietnam
         *     * `VG` - Virgin Islands (British)
         *     * `VI` - Virgin Islands (U.S.)
         *     * `WF` - Wallis and Futuna
         *     * `EH` - Western Sahara
         *     * `YE` - Yemen
         *     * `ZM` - Zambia
         *     * `ZW` - Zimbabwe
         * @enum {string}
         */
        CountryEnum: "AF" | "AX" | "AL" | "DZ" | "AS" | "AD" | "AO" | "AI" | "AQ" | "AG" | "AR" | "AM" | "AW" | "AU" | "AT" | "AZ" | "BS" | "BH" | "BD" | "BB" | "BY" | "BE" | "BZ" | "BJ" | "BM" | "BT" | "BO" | "BQ" | "BA" | "BW" | "BV" | "BR" | "IO" | "BN" | "BG" | "BF" | "BI" | "CV" | "KH" | "CM" | "CA" | "KY" | "CF" | "TD" | "CL" | "CN" | "CX" | "CC" | "CO" | "KM" | "CG" | "CK" | "CR" | "CI" | "HR" | "CU" | "CW" | "CY" | "CZ" | "CD" | "DK" | "DJ" | "DM" | "DO" | "EC" | "EG" | "SV" | "GQ" | "ER" | "EE" | "SZ" | "ET" | "FK" | "FO" | "FJ" | "FI" | "FR" | "GF" | "PF" | "TF" | "GA" | "GM" | "GE" | "DE" | "GH" | "GI" | "GR" | "GL" | "GD" | "GP" | "GU" | "GT" | "GG" | "GN" | "GW" | "GY" | "HT" | "HM" | "HN" | "HK" | "HU" | "IS" | "IN" | "ID" | "IR" | "IQ" | "IE" | "IM" | "IL" | "IT" | "JM" | "JP" | "JE" | "JO" | "KZ" | "KE" | "KI" | "KW" | "KG" | "LA" | "LV" | "LB" | "LS" | "LR" | "LY" | "LI" | "LT" | "LU" | "MO" | "MG" | "MW" | "MY" | "MV" | "ML" | "MT" | "MH" | "MQ" | "MR" | "MU" | "YT" | "MX" | "FM" | "MD" | "MC" | "MN" | "ME" | "MS" | "MA" | "MZ" | "MM" | "NA" | "NR" | "NP" | "NL" | "NC" | "NZ" | "NI" | "NE" | "NG" | "NU" | "NF" | "KP" | "MK" | "MP" | "NO" | "OM" | "PK" | "PW" | "PS" | "PA" | "PG" | "PY" | "PE" | "PH" | "PN" | "PL" | "PT" | "PR" | "QA" | "RE" | "RO" | "RU" | "RW" | "BL" | "SH" | "KN" | "LC" | "MF" | "PM" | "VC" | "WS" | "SM" | "ST" | "SA" | "SN" | "RS" | "SC" | "SL" | "SG" | "SX" | "SK" | "SI" | "SB" | "SO" | "ZA" | "GS" | "KR" | "SS" | "ES" | "LK" | "SD" | "SR" | "SJ" | "SE" | "CH" | "SY" | "TW" | "TJ" | "TZ" | "TH" | "TL" | "TG" | "TK" | "TO" | "TT" | "TN" | "TR" | "TM" | "TC" | "TV" | "UG" | "UA" | "AE" | "GB" | "UM" | "US" | "UY" | "UZ" | "VU" | "VA" | "VE" | "VN" | "VG" | "VI" | "WF" | "EH" | "YE" | "ZM" | "ZW";
        Detail: {
            readonly detail: string;
        };
        LastMessage: {
            body: string;
            is_mine: boolean;
            /** Format: date-time */
            created_at: string;
        };
        ListingDetail: {
            readonly id: number;
            title: string;
            /** Format: decimal */
            price: string;
            city: string;
            condition: components["schemas"]["ConditionEnum"];
            status?: components["schemas"]["ListingStatusEnum"];
            readonly category: string;
            readonly seller: components["schemas"]["PublicProfile"];
            /** Format: uri */
            readonly cover_image: string;
            /** Format: date-time */
            readonly created_at: string;
            description: string;
            quantity?: number;
            readonly images: components["schemas"]["ListingImage"][];
        };
        /**
         * @description * `active` - Active
         *     * `hidden` - Hidden
         * @enum {string}
         */
        ListingEditableStatusEnum: "active" | "hidden";
        ListingImage: {
            readonly id: number;
            /** Format: uri */
            image: string;
            position?: number;
        };
        ListingImagePosition: {
            readonly id: number;
            /** Format: uri */
            readonly image: string | null;
            position?: number;
        };
        ListingImageRequest: {
            /** Format: binary */
            image: Blob;
            position?: number;
        };
        ListingList: {
            readonly id: number;
            title: string;
            /** Format: decimal */
            price: string;
            city: string;
            condition: components["schemas"]["ConditionEnum"];
            status?: components["schemas"]["ListingStatusEnum"];
            readonly category: string;
            readonly seller: components["schemas"]["ListingSeller"];
            /** Format: uri */
            readonly cover_image: string;
            /** Format: date-time */
            readonly created_at: string;
        };
        ListingSeller: {
            /** @description Required. 150 characters or fewer. Letters, digits and @/./+/-/_ only. */
            username: string;
            /** Format: uri */
            readonly avatar: string | null;
        };
        ListingSellerRequest: {
            /** @description Required. 150 characters or fewer. Letters, digits and @/./+/-/_ only. */
            username: string;
        };
        /**
         * @description * `active` - Active
         *     * `hidden` - Hidden
         *     * `sold_out` - Sold out
         * @enum {string}
         */
        ListingStatusEnum: "active" | "hidden" | "sold_out";
        ListingSummary: {
            readonly id: number;
            readonly title: string;
            /** Format: decimal */
            readonly price: string;
            readonly status: components["schemas"]["ListingStatusEnum"];
            /** Format: uri */
            readonly cover_image: string;
        };
        LoginRequest: {
            phone_number: string;
        };
        MarkAllRead: {
            readonly marked_read: number;
        };
        MarkRead: {
            readonly marked_read: number;
        };
        Message: {
            readonly id: number;
            body: string;
            readonly is_mine: boolean;
            readonly is_read: boolean;
            /** Format: date-time */
            readonly created_at: string;
        };
        MessageRequest: {
            body: string;
        };
        MyListing: {
            readonly id: number;
            title: string;
            description: string;
            /** Format: decimal */
            price: string;
            quantity?: number;
            condition: components["schemas"]["ConditionEnum"];
            city: string;
            category: string;
            status?: components["schemas"]["ListingStatusEnum"];
            readonly images: components["schemas"]["ListingImage"][];
            /** Format: date-time */
            readonly created_at: string;
            /** Format: date-time */
            readonly updated_at: string;
        };
        MyListingRequest: {
            title: string;
            description: string;
            /** Format: decimal */
            price: string;
            quantity?: number;
            condition: components["schemas"]["ConditionEnum"];
            city: string;
            category: string;
            status?: components["schemas"]["ListingEditableStatusEnum"];
        };
        MyProfile: {
            readonly phone_number: string;
            /** @description Required. 150 characters or fewer. Letters, digits and @/./+/-/_ only. */
            username: string;
            first_name?: string;
            last_name?: string;
            /** Email address */
            email?: string;
            bio?: string;
            /** Format: uri */
            avatar?: string | null;
            /** Format: date-time */
            readonly date_joined: string;
        };
        Notification: {
            readonly id: number;
            readonly notification_type: components["schemas"]["NotificationTypeEnum"];
            readonly message: string;
            readonly order: number | null;
            readonly conversation: number | null;
            is_read: boolean;
            /** Format: date-time */
            readonly created_at: string;
        };
        /**
         * @description * `new_order` - New order
         *     * `order_status_changed` - Order status changed
         *     * `order_cancelled_by_buyer` - Order cancelled by buyer
         *     * `new_message` - New message
         *     * `new_review` - New review
         * @enum {string}
         */
        NotificationTypeEnum: "new_order" | "order_status_changed" | "order_cancelled_by_buyer" | "new_message" | "new_review";
        /** @enum {unknown} */
        NullEnum: null;
        OTPVerifyRequest: {
            phone_number: string;
            otp: string;
        };
        OrderDetail: {
            readonly id: number;
            readonly status: components["schemas"]["OrderStatusEnum"];
            /** Format: decimal */
            readonly total_amount: string;
            readonly buyer: components["schemas"]["ListingSeller"];
            readonly seller: components["schemas"]["ListingSeller"];
            readonly items: components["schemas"]["OrderItem"][];
            /** Format: date-time */
            readonly created_at: string;
            readonly shipping_address: components["schemas"]["ShippingAddress"];
            readonly payment: components["schemas"]["Payment"];
            readonly status_history: components["schemas"]["OrderStatusHistory"][];
            readonly review: components["schemas"]["OrderReview"] | null;
        };
        OrderItem: {
            readonly id: number;
            readonly listing: number;
            readonly listing_title: string;
            /** Format: decimal */
            readonly unit_price: string;
            readonly quantity: number;
            /** Format: decimal */
            readonly subtotal: string;
        };
        OrderList: {
            readonly id: number;
            readonly status: components["schemas"]["OrderStatusEnum"];
            /** Format: decimal */
            readonly total_amount: string;
            readonly buyer: components["schemas"]["ListingSeller"];
            readonly seller: components["schemas"]["ListingSeller"];
            readonly items: components["schemas"]["OrderItem"][];
            /** Format: date-time */
            readonly created_at: string;
        };
        OrderReview: {
            readonly id: number;
            readonly rating: number;
            readonly comment: string;
            /** Format: date-time */
            readonly created_at: string;
        };
        /**
         * @description * `pending` - Pending
         *     * `confirmed` - Confirmed
         *     * `dispatched` - Dispatched
         *     * `delivered` - Delivered
         *     * `cancelled` - Cancelled
         * @enum {string}
         */
        OrderStatusEnum: "pending" | "confirmed" | "dispatched" | "delivered" | "cancelled";
        OrderStatusHistory: {
            readonly from_status: components["schemas"]["OrderStatusEnum"] | components["schemas"]["BlankEnum"];
            readonly to_status: components["schemas"]["OrderStatusEnum"];
            /** @description Required. 150 characters or fewer. Letters, digits and @/./+/-/_ only. */
            readonly changed_by: string;
            /** Format: date-time */
            readonly created_at: string;
        };
        PaginatedAddressList: {
            /** @example 123 */
            count: number;
            /**
             * Format: uri
             * @example http://api.example.org/accounts/?page=4
             */
            next?: string | null;
            /**
             * Format: uri
             * @example http://api.example.org/accounts/?page=2
             */
            previous?: string | null;
            results: components["schemas"]["Address"][];
        };
        PaginatedConversationList: {
            /** @example 123 */
            count: number;
            /**
             * Format: uri
             * @example http://api.example.org/accounts/?page=4
             */
            next?: string | null;
            /**
             * Format: uri
             * @example http://api.example.org/accounts/?page=2
             */
            previous?: string | null;
            results: components["schemas"]["Conversation"][];
        };
        PaginatedListingListList: {
            /** @example 123 */
            count: number;
            /**
             * Format: uri
             * @example http://api.example.org/accounts/?page=4
             */
            next?: string | null;
            /**
             * Format: uri
             * @example http://api.example.org/accounts/?page=2
             */
            previous?: string | null;
            results: components["schemas"]["ListingList"][];
        };
        PaginatedMessageList: {
            /** @example 123 */
            count: number;
            /**
             * Format: uri
             * @example http://api.example.org/accounts/?page=4
             */
            next?: string | null;
            /**
             * Format: uri
             * @example http://api.example.org/accounts/?page=2
             */
            previous?: string | null;
            results: components["schemas"]["Message"][];
        };
        PaginatedMyListingList: {
            /** @example 123 */
            count: number;
            /**
             * Format: uri
             * @example http://api.example.org/accounts/?page=4
             */
            next?: string | null;
            /**
             * Format: uri
             * @example http://api.example.org/accounts/?page=2
             */
            previous?: string | null;
            results: components["schemas"]["MyListing"][];
        };
        PaginatedNotificationList: {
            /** @example 123 */
            count: number;
            /**
             * Format: uri
             * @example http://api.example.org/accounts/?page=4
             */
            next?: string | null;
            /**
             * Format: uri
             * @example http://api.example.org/accounts/?page=2
             */
            previous?: string | null;
            results: components["schemas"]["Notification"][];
        };
        PaginatedOrderListList: {
            /** @example 123 */
            count: number;
            /**
             * Format: uri
             * @example http://api.example.org/accounts/?page=4
             */
            next?: string | null;
            /**
             * Format: uri
             * @example http://api.example.org/accounts/?page=2
             */
            previous?: string | null;
            results: components["schemas"]["OrderList"][];
        };
        PaginatedReviewList: {
            /** @example 123 */
            count: number;
            /**
             * Format: uri
             * @example http://api.example.org/accounts/?page=4
             */
            next?: string | null;
            /**
             * Format: uri
             * @example http://api.example.org/accounts/?page=2
             */
            previous?: string | null;
            results: components["schemas"]["Review"][];
        };
        PatchedAddressRequest: {
            full_name?: string;
            phone_number?: string;
            line1?: string;
            line2?: string;
            city?: string;
            state?: string;
            postal_code?: string;
            country?: components["schemas"]["CountryEnum"];
            is_default?: boolean;
        };
        PatchedBuyerOrderRequest: {
            status?: components["schemas"]["OrderStatusEnum"];
        };
        PatchedCartItemRequest: {
            quantity?: number;
        };
        PatchedListingImagePositionRequest: {
            position?: number;
        };
        PatchedMyListingRequest: {
            title?: string;
            description?: string;
            /** Format: decimal */
            price?: string;
            quantity?: number;
            condition?: components["schemas"]["ConditionEnum"];
            city?: string;
            category?: string;
            status?: components["schemas"]["ListingEditableStatusEnum"];
        };
        PatchedMyProfileRequest: {
            /** @description Required. 150 characters or fewer. Letters, digits and @/./+/-/_ only. */
            username?: string;
            first_name?: string;
            last_name?: string;
            /** Email address */
            email?: string;
            bio?: string;
            /** Format: binary */
            avatar?: Blob | null;
        };
        PatchedNotificationRequest: {
            is_read?: boolean;
        };
        PatchedSellerOrderRequest: {
            status?: components["schemas"]["OrderStatusEnum"];
        };
        Payment: {
            readonly method: components["schemas"]["PaymentMethodEnum"];
            readonly status: components["schemas"]["PaymentStatusEnum"];
            /** Format: decimal */
            readonly amount: string;
            readonly card_last4: string;
            readonly transaction_id: string;
            /** Format: date-time */
            readonly paid_at: string | null;
        };
        /**
         * @description * `cod` - Cash on delivery
         *     * `card` - Card
         * @enum {string}
         */
        PaymentMethodEnum: "cod" | "card";
        /**
         * @description * `pending` - Pending
         *     * `paid` - Paid
         *     * `refunded` - Refunded
         *     * `cancelled` - Cancelled
         * @enum {string}
         */
        PaymentStatusEnum: "pending" | "paid" | "refunded" | "cancelled";
        PublicProfile: {
            /** @description Required. 150 characters or fewer. Letters, digits and @/./+/-/_ only. */
            readonly username: string;
            readonly first_name: string;
            readonly last_name: string;
            readonly bio: string;
            /** Format: uri */
            readonly avatar: string | null;
            /** Format: date-time */
            readonly date_joined: string;
        };
        PublicProfileWithRating: {
            /** @description Required. 150 characters or fewer. Letters, digits and @/./+/-/_ only. */
            readonly username: string;
            readonly first_name: string;
            readonly last_name: string;
            readonly bio: string;
            /** Format: uri */
            readonly avatar: string | null;
            /** Format: date-time */
            readonly date_joined: string;
            readonly rating: components["schemas"]["Rating"];
        };
        Rating: {
            /** Format: double */
            average: number | null;
            count: number;
        };
        Review: {
            readonly id: number;
            rating: number;
            comment: string;
            readonly buyer: components["schemas"]["ListingSeller"];
            /** Format: date-time */
            readonly created_at: string;
        };
        ReviewRequest: {
            rating: number;
            comment: string;
        };
        SellerCart: {
            readonly seller: components["schemas"]["ListingSeller"];
            readonly items: components["schemas"]["CartItem"][];
            /** Format: decimal */
            readonly subtotal: string;
        };
        SellerOrder: {
            readonly id: number;
            status: components["schemas"]["OrderStatusEnum"];
            /** Format: decimal */
            readonly total_amount: string;
            readonly buyer: components["schemas"]["ListingSeller"];
            readonly seller: components["schemas"]["ListingSeller"];
            readonly items: components["schemas"]["OrderItem"][];
            /** Format: date-time */
            readonly created_at: string;
            readonly shipping_address: components["schemas"]["ShippingAddress"];
            readonly payment: components["schemas"]["Payment"];
            readonly status_history: components["schemas"]["OrderStatusHistory"][];
            readonly review: components["schemas"]["OrderReview"] | null;
        };
        ShippingAddress: {
            full_name: string;
            phone_number: string;
            line1: string;
            line2: string;
            city: string;
            state: string;
            postal_code: string;
            country: string;
        };
        ShippingAddressRequest: {
            full_name: string;
            phone_number: string;
            line1: string;
            line2: string;
            city: string;
            state: string;
            postal_code: string;
            country: string;
        };
        Signup: {
            phone_number: string;
            /** @description Required. 150 characters or fewer. Letters, digits and @/./+/-/_ only. */
            username: string;
        };
        SignupRequest: {
            phone_number: string;
            /** @description Required. 150 characters or fewer. Letters, digits and @/./+/-/_ only. */
            username: string;
            password: string;
        };
        TokenBlacklistRequest: {
            refresh: string;
        };
        TokenPair: {
            readonly refresh: string;
            readonly access: string;
        };
        UnreadCount: {
            readonly unread_count: number;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    addresses_list: {
        parameters: {
            query?: {
                /** @description A page number within the paginated result set. */
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaginatedAddressList"];
                };
            };
        };
    };
    addresses_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddressRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["AddressRequest"];
                "multipart/form-data": components["schemas"]["AddressRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Address"];
                };
            };
        };
    };
    addresses_retrieve: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Address"];
                };
            };
        };
    };
    addresses_destroy: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No response body */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    addresses_partial_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["PatchedAddressRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["PatchedAddressRequest"];
                "multipart/form-data": components["schemas"]["PatchedAddressRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Address"];
                };
            };
        };
    };
    auth_login_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["LoginRequest"];
                "multipart/form-data": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Detail"];
                };
            };
        };
    };
    auth_login_verify_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OTPVerifyRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["OTPVerifyRequest"];
                "multipart/form-data": components["schemas"]["OTPVerifyRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TokenPair"];
                };
            };
        };
    };
    auth_logout_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TokenBlacklistRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["TokenBlacklistRequest"];
                "multipart/form-data": components["schemas"]["TokenBlacklistRequest"];
            };
        };
        responses: {
            /** @description No response body */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    auth_signup_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SignupRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["SignupRequest"];
                "multipart/form-data": components["schemas"]["SignupRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Signup"];
                };
            };
        };
    };
    auth_signup_verify_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OTPVerifyRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["OTPVerifyRequest"];
                "multipart/form-data": components["schemas"]["OTPVerifyRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TokenPair"];
                };
            };
        };
    };
    auth_token_refresh_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ActiveUserTokenRefreshRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["ActiveUserTokenRefreshRequest"];
                "multipart/form-data": components["schemas"]["ActiveUserTokenRefreshRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ActiveUserTokenRefresh"];
                };
            };
        };
    };
    cart_retrieve: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Cart"];
                };
            };
        };
    };
    cart_items_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CartItemCreateRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["CartItemCreateRequest"];
                "multipart/form-data": components["schemas"]["CartItemCreateRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CartItemCreate"];
                };
            };
        };
    };
    cart_items_destroy: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No response body */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    cart_items_partial_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["PatchedCartItemRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["PatchedCartItemRequest"];
                "multipart/form-data": components["schemas"]["PatchedCartItemRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CartItem"];
                };
            };
        };
    };
    categories_list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Category"][];
                };
            };
        };
    };
    checkout_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CheckoutRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["CheckoutRequest"];
                "multipart/form-data": components["schemas"]["CheckoutRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CheckoutResponse"];
                };
            };
        };
    };
    conversations_list: {
        parameters: {
            query?: {
                /** @description A page number within the paginated result set. */
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaginatedConversationList"];
                };
            };
        };
    };
    conversations_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ConversationStartRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["ConversationStartRequest"];
                "multipart/form-data": components["schemas"]["ConversationStartRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Conversation"];
                };
            };
        };
    };
    conversations_messages_list: {
        parameters: {
            query?: {
                after?: number;
                /** @description A page number within the paginated result set. */
                page?: number;
            };
            header?: never;
            path: {
                conversation_pk: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaginatedMessageList"];
                };
            };
        };
    };
    conversations_messages_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                conversation_pk: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MessageRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["MessageRequest"];
                "multipart/form-data": components["schemas"]["MessageRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Message"];
                };
            };
        };
    };
    conversations_read_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                conversation_pk: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarkRead"];
                };
            };
        };
    };
    conversations_retrieve: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Conversation"];
                };
            };
        };
    };
    listings_list: {
        parameters: {
            query?: {
                category?: string;
                city?: string;
                /**
                 * @description * `new` - New
                 *     * `used` - Used
                 */
                condition?: "new" | "used";
                max_price?: number;
                min_price?: number;
                /** @description Which field to use when ordering the results. */
                ordering?: string;
                /** @description A page number within the paginated result set. */
                page?: number;
                /** @description A search term. */
                search?: string;
                seller?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaginatedListingListList"];
                };
            };
        };
    };
    listings_retrieve: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListingDetail"];
                };
            };
        };
    };
    my_listings_list: {
        parameters: {
            query?: {
                /** @description A page number within the paginated result set. */
                page?: number;
                /** @description A search term. */
                search?: string;
                /**
                 * @description * `active` - Active
                 *     * `hidden` - Hidden
                 *     * `sold_out` - Sold out
                 */
                status?: "active" | "hidden" | "sold_out";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaginatedMyListingList"];
                };
            };
        };
    };
    my_listings_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MyListingRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["MyListingRequest"];
                "multipart/form-data": components["schemas"]["MyListingRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MyListing"];
                };
            };
        };
    };
    my_listings_images_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                listing_pk: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ListingImageRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["ListingImageRequest"];
                "multipart/form-data": components["schemas"]["ListingImageRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListingImage"];
                };
            };
        };
    };
    my_listings_images_destroy: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
                listing_pk: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No response body */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    my_listings_images_partial_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
                listing_pk: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["PatchedListingImagePositionRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["PatchedListingImagePositionRequest"];
                "multipart/form-data": components["schemas"]["PatchedListingImagePositionRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListingImagePosition"];
                };
            };
        };
    };
    my_listings_retrieve: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MyListing"];
                };
            };
        };
    };
    my_listings_destroy: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No response body */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    my_listings_partial_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["PatchedMyListingRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["PatchedMyListingRequest"];
                "multipart/form-data": components["schemas"]["PatchedMyListingRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MyListing"];
                };
            };
        };
    };
    notifications_list: {
        parameters: {
            query?: {
                is_read?: boolean;
                /** @description A page number within the paginated result set. */
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaginatedNotificationList"];
                };
            };
        };
    };
    notifications_partial_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["PatchedNotificationRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["PatchedNotificationRequest"];
                "multipart/form-data": components["schemas"]["PatchedNotificationRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Notification"];
                };
            };
        };
    };
    notifications_mark_all_read_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarkAllRead"];
                };
            };
        };
    };
    notifications_unread_count_retrieve: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnreadCount"];
                };
            };
        };
    };
    orders_list: {
        parameters: {
            query?: {
                /** @description A page number within the paginated result set. */
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaginatedOrderListList"];
                };
            };
        };
    };
    orders_review_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                order_pk: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReviewRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["ReviewRequest"];
                "multipart/form-data": components["schemas"]["ReviewRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Review"];
                };
            };
        };
    };
    orders_retrieve: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuyerOrder"];
                };
            };
        };
    };
    orders_partial_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["PatchedBuyerOrderRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["PatchedBuyerOrderRequest"];
                "multipart/form-data": components["schemas"]["PatchedBuyerOrderRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuyerOrder"];
                };
            };
        };
    };
    sales_list: {
        parameters: {
            query?: {
                /** @description A page number within the paginated result set. */
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaginatedOrderListList"];
                };
            };
        };
    };
    sales_retrieve: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SellerOrder"];
                };
            };
        };
    };
    sales_partial_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["PatchedSellerOrderRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["PatchedSellerOrderRequest"];
                "multipart/form-data": components["schemas"]["PatchedSellerOrderRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SellerOrder"];
                };
            };
        };
    };
    users_retrieve: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                username: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublicProfileWithRating"];
                };
            };
        };
    };
    users_reviews_list: {
        parameters: {
            query?: {
                /** @description A page number within the paginated result set. */
                page?: number;
            };
            header?: never;
            path: {
                username: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaginatedReviewList"];
                };
            };
        };
    };
    users_me_retrieve: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MyProfile"];
                };
            };
        };
    };
    users_me_destroy: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No response body */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    users_me_partial_update: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["PatchedMyProfileRequest"];
                "application/x-www-form-urlencoded": components["schemas"]["PatchedMyProfileRequest"];
                "multipart/form-data": components["schemas"]["PatchedMyProfileRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MyProfile"];
                };
            };
        };
    };
}
