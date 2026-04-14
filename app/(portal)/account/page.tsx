import { requireCustomer } from "@/lib/auth";
import { formatGBP } from "@/lib/money";

export default async function AccountPage() {
  const customer = await requireCustomer();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink-900">Account</h1>
        <p className="text-sm text-ink-500">
          Your Wienerberger trade account details.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-base font-semibold text-ink-900">
            Company details
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <Field label="Account number" value={customer.accountNumber} />
            <Field label="Company" value={customer.companyName} />
            <Field label="Primary contact" value={customer.contactName} />
            <Field label="Email" value={customer.email} />
            <Field label="Phone" value={customer.phone ?? "—"} />
            <Field
              label="Address"
              value={[
                customer.addressLine1,
                customer.addressLine2,
                `${customer.city} ${customer.postcode}`,
                customer.country,
              ]
                .filter(Boolean)
                .join("\n")}
              multiline
            />
          </dl>
        </div>

        <div className="card p-6">
          <h2 className="text-base font-semibold text-ink-900">
            Commercial terms
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <Field
              label="Contract discount"
              value={`${customer.discountPercent}% off list prices`}
              highlight
            />
            <Field
              label="Credit limit"
              value={formatGBP(customer.creditLimit)}
            />
            <Field label="Currency" value="GBP (£)" />
            <Field label="Payment terms" value="Net 30 days" />
          </dl>

          <div className="mt-6 rounded-md border border-ink-100 bg-sand-50 p-4 text-xs text-ink-600">
            To change your commercial terms or address, contact your
            Wienerberger account manager on 0161 491 8200.
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  multiline,
  highlight,
}: {
  label: string;
  value: string;
  multiline?: boolean;
  highlight?: boolean;
}) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-ink-500">{label}</dt>
      <dd
        className={`mt-1 ${multiline ? "whitespace-pre-line" : ""} ${
          highlight ? "font-medium text-wb-600" : "text-ink-900"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
