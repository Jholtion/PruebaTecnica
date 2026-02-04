(function () {
    "use strict";

    angular
        .module("app")
        .controller("MainController", function ($scope, DataService, $timeout) {
            
            $scope.sellers = [];
            $scope.chartData = [];
            $scope.gridInstance = null;

            
            // Configuración del DataGrid
            
            $scope.gridOptions = {
                selection: {
                    mode: "single",
                },

                bindingOptions: {
                    dataSource: "sellers",
                },

                onInitialized: function (e) {
                    $scope.gridInstance = e.component;
                },

                onContentReady: function () {
                    syncChartWithGrid();
                },

                filterRow: { visible: true },
                headerFilter: { visible: true },
                searchPanel: {
                    visible: true,
                    placeholder: "Buscar vendedor...",
                },

                paging: { pageSize: 10 },
                showBorders: true,

                columns: [
                    {
                        dataField: "id",
                        caption: "ID",
                        width: 60,
                    },
                    { dataField: "name", caption: "Nombre" },
                    { dataField: "lastname", caption: "Apellido" },
                    { dataField: "city", caption: "Ciudad" },
                    { dataField: "phone", caption: "Teléfono" },
                    { dataField: "country", caption: "País" },
                    {
                        dataField: "sales",
                        caption: "Ventas",
                        dataType: "number",
                        format: { type: "currency", precision: 2 },
                    },
                ],
            };

            
            // Configuración del Chart
            
            $scope.chartOptions = {
                bindingOptions: {
                    dataSource: "chartData",
                },

                title: "Ventas por vendedor",
                rotated: true,

                valueAxis: {
                    title: "Ventas",
                },

                series: [
                    {
                        type: "bar",
                        argumentField: "name",
                        valueField: "sales",
                    },
                ],

                tooltip: {
                    enabled: true,
                    customizeTooltip: function (arg) {
                        return {
                            text: arg.argument + ": $" + arg.value.toLocaleString(),
                        };
                    },
                },
                onPointClick: function (e) {
                    const sellerName = e.target.originalArgument;
                    highlightSellerInGrid(sellerName);
                },
            };

            
            // Carga de datos
            
            DataService.getSellers().then(function (response) {

                $scope.sellers.push(...response.data.sellers);

                $timeout(syncChartWithGrid);
            }).catch(function (error) {
                console.error("Error al cargar los datos: ", error);
            });

            
            // Sincronización Chart - Grid
            
            function syncChartWithGrid() {
                if (!$scope.gridInstance) return;
                const visibleRows = $scope.gridInstance
                    .getVisibleRows()
                    .filter((r) => r.rowType === "data")
                    .map((r) => r.data);
                $scope.chartData.length = 0;
                Array.prototype.push.apply($scope.chartData, visibleRows);
            }
            
            // Resaltar vendedor en Grid
        
            function highlightSellerInGrid(name) {
                if (!$scope.gridInstance) return;
                $scope.gridInstance.clearSelection();
                const rows = $scope.gridInstance.getVisibleRows();
                rows.forEach(function (row) {
                    if (row.rowType === "data" && row.data.name === name) {
                        $scope.gridInstance.selectRows([row.key], false);
                    }
                });
            }
        });

})();
