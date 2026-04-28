function onLoad_FillWarehousesFromResourceQC(executionContext) {

    var formContext = executionContext.getFormContext();

    var resourceAttr = formContext.getAttribute("ctkyelo_resource");
    if (!resourceAttr || !resourceAttr.getValue()) {
        return;
    }

    var resourceId = resourceAttr.getValue()[0].id.replace(/[{}]/g, "");

    // 1️⃣ Get Resource → Warehouse
    Xrm.WebApi.retrieveRecord(
        "bookableresource",
        resourceId,
        "?$select=_msdyn_warehouse_value"
    ).then(function (resource) {

        if (!resource._msdyn_warehouse_value) return;

        var warehouseId = resource._msdyn_warehouse_value;

        // 2️⃣ Get Warehouse → Main Refilling Warehouse
        return Xrm.WebApi.retrieveRecord(
            "msdyn_warehouse",
            warehouseId,
            "?$select=_msdyn_mainrefillingwarehouse_value"
        ).then(function (warehouse) {

            // 🔹 From Warehouse = Main Refilling Warehouse
            if (warehouse._msdyn_mainrefillingwarehouse_value) {
                formContext.getAttribute("ctkyelo_fromwarehouse").setValue([
                    {
                        id: warehouse._msdyn_mainrefillingwarehouse_value,
                        name: warehouse["_msdyn_mainrefillingwarehouse_value@OData.Community.Display.V1.FormattedValue"],
                        entityType: "msdyn_warehouse"
                    }
                ]);
            }

            // 🔹 To Warehouse = Resource Warehouse
            formContext.getAttribute("ctkyelo_towarehouse").setValue([
                {
                    id: warehouseId,
                    name: resource["_msdyn_warehouse_value@OData.Community.Display.V1.FormattedValue"],
                    entityType: "msdyn_warehouse"
                }
            ]);
        });

    }).catch(function (error) {
        console.error("OnLoad warehouse fill error:", error.message);
    });
}
