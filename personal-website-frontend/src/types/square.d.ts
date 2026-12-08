interface SquareCard {
    attach(selector: string): Promise<void>;
    destroy(): Promise<boolean>;
    tokenize(verificationDetails: {
    amount: string;
    currencyCode: string;
    intent: "CHARGE";
    customerInitiated: boolean;
    sellerKeyedIn: boolean;
    billingContact: {
        email?: string;
        phone?: string;
        countryCode: string;
    };
    }): Promise<{
        status: string;
        token?: string;
        errors?: { message: string }[];
    }>;
}

interface SquarePayments {
    card(): Promise<SquareCard>;
}

interface Window {
    Square?: {
        payments(
            applicationId: string,
            locationId: string
        ): SquarePayments;
    };
}
