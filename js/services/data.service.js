(function () {
    "use strict";
    angular.module("app").service("DataService", function ($http) {
    this.getSellers = function () {
        return $http.get("data/sellers.json");
    };
    });
})();
