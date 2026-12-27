import { Category } from "../domain/Category";
import { Priority } from "../domain/Priority";
import { RequestDescription } from "../domain/RequestDescription";
import { Requester } from "../domain/Requester";
import { RequestId } from "../domain/RequestId";
import { RequestTitle } from "../domain/RequestTitle";
import { ServiceRequest } from "../domain/ServiceRequest";
import { ServiceRequestCollection } from "../domain/ServiceRequestCollection";

export class SeedRequests {
  public static collection(): ServiceRequestCollection {
    const requests = [
      SeedRequests.accessibilityRequest(),
      SeedRequests.accessRequest(),
      SeedRequests.contentRequest(),
      SeedRequests.technicalRequest(),
      SeedRequests.accountRequest(),
      SeedRequests.resolvedRequest(),
    ];
    return new ServiceRequestCollection(requests);
  }

  private static accessibilityRequest(): ServiceRequest {
    return ServiceRequest.open({
      id: RequestId.from("demo-001"),
      title: RequestTitle.from(
        "Demo: PDF form is not readable by a screen reader",
      ),
      description: RequestDescription.from(
        "Demonstration data. The downloadable form has no tagged structure, so a screen reader announces the fields out of order.",
      ),
      requester: Requester.from("Demo Requester A", "demo.a@example.org"),
      category: Category.from("accessibility"),
      priority: Priority.from("high"),
      createdAt: new Date("2026-12-20T09:15:00.000Z"),
    });
  }

  private static accessRequest(): ServiceRequest {
    const request = ServiceRequest.open({
      id: RequestId.from("demo-002"),
      title: RequestTitle.from(
        "Demo: cannot sign in with the digital identity",
      ),
      description: RequestDescription.from(
        "Demonstration data. After confirming the identity, the service returns to the home page without opening the requested area.",
      ),
      requester: Requester.from("Demo Requester B", "demo.b@example.org"),
      category: Category.from("access"),
      priority: Priority.from("urgent"),
      createdAt: new Date("2026-12-21T13:40:00.000Z"),
    });
    request.start(new Date("2026-12-21T14:05:00.000Z"));
    return request;
  }

  private static contentRequest(): ServiceRequest {
    return ServiceRequest.open({
      id: RequestId.from("demo-003"),
      title: RequestTitle.from(
        "Demo: service page shows an outdated deadline",
      ),
      description: RequestDescription.from(
        "Demonstration data. The published page still shows last year's deadline while the official notice was updated this month.",
      ),
      requester: Requester.from("Demo Requester C", "demo.c@example.org"),
      category: Category.from("content"),
      priority: Priority.from("normal"),
      createdAt: new Date("2026-12-22T10:00:00.000Z"),
    });
  }

  private static technicalRequest(): ServiceRequest {
    const request = ServiceRequest.open({
      id: RequestId.from("demo-004"),
      title: RequestTitle.from(
        "Demo: file upload fails for documents over 2 MB",
      ),
      description: RequestDescription.from(
        "Demonstration data. The upload stops without an error message when the attachment is larger than two megabytes.",
      ),
      requester: Requester.from("Demo Requester D", "demo.d@example.org"),
      category: Category.from("technical"),
      priority: Priority.from("high"),
      createdAt: new Date("2026-12-22T16:25:00.000Z"),
    });
    request.start(new Date("2026-12-23T08:30:00.000Z"));
    return request;
  }

  private static accountRequest(): ServiceRequest {
    return ServiceRequest.open({
      id: RequestId.from("demo-005"),
      title: RequestTitle.from(
        "Demo: update the contact email on my account",
      ),
      description: RequestDescription.from(
        "Demonstration data. The account still points to an old email address and notifications are not arriving.",
      ),
      requester: Requester.from("Demo Requester E", "demo.e@example.org"),
      category: Category.from("account"),
      priority: Priority.from("low"),
      createdAt: new Date("2026-12-23T11:10:00.000Z"),
    });
  }

  private static resolvedRequest(): ServiceRequest {
    const request = ServiceRequest.open({
      id: RequestId.from("demo-006"),
      title: RequestTitle.from(
        "Demo: keyboard focus disappears in the main menu",
      ),
      description: RequestDescription.from(
        "Demonstration data. When navigating with the keyboard, the focus indicator is not visible on the main menu items.",
      ),
      requester: Requester.from("Demo Requester F", "demo.f@example.org"),
      category: Category.from("accessibility"),
      priority: Priority.from("normal"),
      createdAt: new Date("2026-12-18T09:00:00.000Z"),
    });
    request.start(new Date("2026-12-18T10:00:00.000Z"));
    request.resolve(
      "Demo resolution: visible focus style restored on every menu item.",
      new Date("2026-12-19T15:30:00.000Z"),
    );
    return request;
  }
}
