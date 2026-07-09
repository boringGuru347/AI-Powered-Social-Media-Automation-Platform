import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function IntegrationCard({ integration }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{integration.name}</CardTitle>
      </CardHeader>

      <CardContent>
        <p>
          <strong>Platform:</strong> {integration.platform}
        </p>

        <p className="mt-2">
          <strong>Created:</strong>{" "}
          {new Date(integration.createdAt).toLocaleString()}
        </p>
      </CardContent>
    </Card>
  );
}