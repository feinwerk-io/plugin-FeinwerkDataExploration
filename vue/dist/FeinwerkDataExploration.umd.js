(function webpackUniversalModuleDefinition(root, factory) {
	if(typeof exports === 'object' && typeof module === 'object')
		module.exports = factory(require("CoreHome"), require("vue"));
	else if(typeof define === 'function' && define.amd)
		define(["CoreHome", ], factory);
	else if(typeof exports === 'object')
		exports["FeinwerkDataExploration"] = factory(require("CoreHome"), require("vue"));
	else
		root["FeinwerkDataExploration"] = factory(root["CoreHome"], root["Vue"]);
})((typeof self !== 'undefined' ? self : this), function(__WEBPACK_EXTERNAL_MODULE__19dc__, __WEBPACK_EXTERNAL_MODULE__8bbf__) {
return /******/ (function(modules) { // webpackBootstrap
/******/ 	// The module cache
/******/ 	var installedModules = {};
/******/
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/
/******/ 		// Check if module is in cache
/******/ 		if(installedModules[moduleId]) {
/******/ 			return installedModules[moduleId].exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = installedModules[moduleId] = {
/******/ 			i: moduleId,
/******/ 			l: false,
/******/ 			exports: {}
/******/ 		};
/******/
/******/ 		// Execute the module function
/******/ 		modules[moduleId].call(module.exports, module, module.exports, __webpack_require__);
/******/
/******/ 		// Flag the module as loaded
/******/ 		module.l = true;
/******/
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/
/******/
/******/ 	// expose the modules object (__webpack_modules__)
/******/ 	__webpack_require__.m = modules;
/******/
/******/ 	// expose the module cache
/******/ 	__webpack_require__.c = installedModules;
/******/
/******/ 	// define getter function for harmony exports
/******/ 	__webpack_require__.d = function(exports, name, getter) {
/******/ 		if(!__webpack_require__.o(exports, name)) {
/******/ 			Object.defineProperty(exports, name, { enumerable: true, get: getter });
/******/ 		}
/******/ 	};
/******/
/******/ 	// define __esModule on exports
/******/ 	__webpack_require__.r = function(exports) {
/******/ 		if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 			Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 		}
/******/ 		Object.defineProperty(exports, '__esModule', { value: true });
/******/ 	};
/******/
/******/ 	// create a fake namespace object
/******/ 	// mode & 1: value is a module id, require it
/******/ 	// mode & 2: merge all properties of value into the ns
/******/ 	// mode & 4: return value when already ns object
/******/ 	// mode & 8|1: behave like require
/******/ 	__webpack_require__.t = function(value, mode) {
/******/ 		if(mode & 1) value = __webpack_require__(value);
/******/ 		if(mode & 8) return value;
/******/ 		if((mode & 4) && typeof value === 'object' && value && value.__esModule) return value;
/******/ 		var ns = Object.create(null);
/******/ 		__webpack_require__.r(ns);
/******/ 		Object.defineProperty(ns, 'default', { enumerable: true, value: value });
/******/ 		if(mode & 2 && typeof value != 'string') for(var key in value) __webpack_require__.d(ns, key, function(key) { return value[key]; }.bind(null, key));
/******/ 		return ns;
/******/ 	};
/******/
/******/ 	// getDefaultExport function for compatibility with non-harmony modules
/******/ 	__webpack_require__.n = function(module) {
/******/ 		var getter = module && module.__esModule ?
/******/ 			function getDefault() { return module['default']; } :
/******/ 			function getModuleExports() { return module; };
/******/ 		__webpack_require__.d(getter, 'a', getter);
/******/ 		return getter;
/******/ 	};
/******/
/******/ 	// Object.prototype.hasOwnProperty.call
/******/ 	__webpack_require__.o = function(object, property) { return Object.prototype.hasOwnProperty.call(object, property); };
/******/
/******/ 	// __webpack_public_path__
/******/ 	__webpack_require__.p = "plugins/FeinwerkDataExploration/vue/dist/";
/******/
/******/
/******/ 	// Load entry module and return exports
/******/ 	return __webpack_require__(__webpack_require__.s = "fae3");
/******/ })
/************************************************************************/
/******/ ({

/***/ "19dc":
/***/ (function(module, exports) {

module.exports = __WEBPACK_EXTERNAL_MODULE__19dc__;

/***/ }),

/***/ "8bbf":
/***/ (function(module, exports) {

module.exports = __WEBPACK_EXTERNAL_MODULE__8bbf__;

/***/ }),

/***/ "fae3":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// EXPORTS
__webpack_require__.d(__webpack_exports__, "ExplorationPage", function() { return /* reexport */ ExplorationPage; });
__webpack_require__.d(__webpack_exports__, "FunnelPage", function() { return /* reexport */ FunnelPage; });
__webpack_require__.d(__webpack_exports__, "SavedReportFooter", function() { return /* reexport */ SavedReportFooter; });
__webpack_require__.d(__webpack_exports__, "KpiCard", function() { return /* reexport */ KpiCard; });

// CONCATENATED MODULE: ./node_modules/@vue/cli-service/lib/commands/build/setPublicPath.js
// This file is imported into lib/wc client bundles.

if (typeof window !== 'undefined') {
  var currentScript = window.document.currentScript
  if (false) { var getCurrentScript; }

  var src = currentScript && currentScript.src.match(/(.+\/)[^/]+\.js(\?.*)?$/)
  if (src) {
    __webpack_require__.p = src[1] // eslint-disable-line
  }
}

// Indicate to webpack that this file can be concatenated
/* harmony default export */ var setPublicPath = (null);

// EXTERNAL MODULE: external {"commonjs":"vue","commonjs2":"vue","root":"Vue"}
var external_commonjs_vue_commonjs2_vue_root_Vue_ = __webpack_require__("8bbf");

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/ExplorationPage.vue?vue&type=template&id=d72d0728

const _hoisted_1 = {
  class: "fwde-page"
};
const _hoisted_2 = ["aria-expanded"];
const _hoisted_3 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-configure",
  "aria-hidden": "true"
}, null, -1);
const _hoisted_4 = ["aria-label"];
const _hoisted_5 = {
  key: 0,
  class: "fwde-section fwde-setup__archived"
};
const _hoisted_6 = {
  key: 1,
  class: "fwde-section fwde-section--saved"
};
const _hoisted_7 = {
  class: "fwde-section"
};
const _hoisted_8 = {
  class: "fwde-section__title"
};
const _hoisted_9 = {
  class: "fwde-section__count"
};
const _hoisted_10 = {
  class: "fwde-section"
};
const _hoisted_11 = {
  class: "fwde-section__title"
};
const _hoisted_12 = {
  class: "fwde-section__count"
};
const _hoisted_13 = {
  class: "fwde-section"
};
const _hoisted_14 = {
  class: "fwde-section__title"
};
const _hoisted_15 = {
  key: 0,
  class: "fwde-filtersummary"
};
const _hoisted_16 = {
  class: "fwde-setup-done"
};
const _hoisted_17 = {
  class: "fwde-page__content"
};
const _hoisted_18 = {
  class: "fwde-card fwde-main"
};
const _hoisted_19 = {
  class: "fwde-card__header"
};
const _hoisted_20 = {
  class: "fwde-card__heading"
};
const _hoisted_21 = ["aria-expanded"];
const _hoisted_22 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-configure",
  "aria-hidden": "true"
}, null, -1);
const _hoisted_23 = {
  key: 0,
  class: "fwde-card__changed"
};
const _hoisted_24 = {
  key: 1,
  class: "fwde-card__description"
};
const _hoisted_25 = ["title"];
const _hoisted_26 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-calendar",
  "aria-hidden": "true"
}, null, -1);
const _hoisted_27 = ["title"];
const _hoisted_28 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-segment",
  "aria-hidden": "true"
}, null, -1);
const _hoisted_29 = ["title"];
const _hoisted_30 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-archive",
  "aria-hidden": "true"
}, null, -1);
const _hoisted_31 = ["title"];
const _hoisted_32 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-rocket",
  "aria-hidden": "true"
}, null, -1);
const _hoisted_33 = ["title"];
const _hoisted_34 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-funnel",
  "aria-hidden": "true"
}, null, -1);
const _hoisted_35 = {
  class: "fwde-card__body"
};
const _hoisted_36 = {
  key: 3,
  class: "fwde-archived-hint"
};
const _hoisted_37 = ["disabled"];
const _hoisted_38 = {
  key: 4,
  class: "fwde-archived-hint"
};
const _hoisted_39 = {
  key: 5,
  class: "fwde-archived-hint"
};
const _hoisted_40 = {
  key: 6,
  class: "fwde-archived-hint"
};
const _hoisted_41 = {
  class: "fwde-archived-place"
};
const _hoisted_42 = {
  key: 2,
  class: "fwde-archived-hint"
};
const _hoisted_43 = ["disabled"];
const _hoisted_44 = {
  key: 2,
  class: "fwde-archived-place"
};
const _hoisted_45 = {
  key: 11,
  class: "pk-emptyDataTable fwde-empty"
};
const _hoisted_46 = {
  class: "fwde-empty__message"
};
const _hoisted_47 = {
  key: 12,
  class: "fwde-compare__hint"
};
const _hoisted_48 = {
  key: 15,
  class: "fwde-table__footer fwde-chart__footer"
};
function render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_ActivityIndicator = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("ActivityIndicator");
  const _component_Alert = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("Alert");
  const _component_SavedPicker = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SavedPicker");
  const _component_DimensionPicker = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("DimensionPicker");
  const _component_PivotPicker = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("PivotPicker");
  const _component_MetricPicker = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("MetricPicker");
  const _component_FilterPanel = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("FilterPanel");
  const _component_CompareSetup = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("CompareSetup");
  const _component_SaveDialog = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SaveDialog");
  const _component_ExplorationToolbar = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("ExplorationToolbar");
  const _component_ExampleQuestions = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("ExampleQuestions");
  const _component_RawCoverageWarning = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("RawCoverageWarning");
  const _component_NoteText = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("NoteText");
  const _component_FailedColumns = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("FailedColumns");
  const _component_ResultChart = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("ResultChart");
  const _component_RowLimit = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("RowLimit");
  const _component_CompareTable = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("CompareTable");
  const _component_PivotTable = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("PivotTable");
  const _component_ResultTable = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("ResultTable");
  const _component_FeedbackBar = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("FeedbackBar");
  const _component_PromoLine = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("PromoLine");
  const _component_PremiumBanner = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("PremiumBanner");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_1, [!_ctx.catalog && !_ctx.loadError ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_ActivityIndicator, {
    key: 0,
    loading: true
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.loadError ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 1,
    severity: "danger"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.loadError), 1)]),
    _: 1
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.catalog && _ctx.state ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    key: 2,
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(['fwde-page__layout', {
      'fwde-page__layout--setup-open': _ctx.setupOpen,
      'fwde-page__layout--folded': _ctx.setupFolded
    }])
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwde-button fwde-setup-toggle",
    "aria-controls": "fwde-setup",
    "aria-expanded": _ctx.setupOpen ? 'true' : 'false',
    onClick: _cache[0] || (_cache[0] = $event => _ctx.setupOpen = !_ctx.setupOpen)
  }, [_hoisted_3, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_Setup')) + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(_ctx.setupOpen ? 'icon-chevron-up' : 'icon-chevron-down'),
    "aria-hidden": "true"
  }, null, 2)], 8, _hoisted_2), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("aside", {
    id: "fwde-setup",
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(['fwde-card', 'fwde-sidebar', {
      'fwde-sidebar--closed': !_ctx.setupOpen
    }]),
    "aria-label": _ctx.translate('FeinwerkDataExploration_Setup')
  }, [_ctx.archived ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", _hoisted_5, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.archivedSetupNote) + " ", 1), _ctx.canCalculate ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 0,
    type: "button",
    class: "fwde-chip__link fwde-archived-raw",
    onClick: _cache[1] || (_cache[1] = $event => _ctx.showReportFigures(false))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ArchivedShowRaw')), 1)) : _ctx.suggestedPeriod && _ctx.suggestedPeriod.date ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 1,
    type: "button",
    class: "fwde-chip__link fwde-setup__shorter",
    onClick: _cache[2] || (_cache[2] = $event => _ctx.showFrom(_ctx.suggestedPeriod.date))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.suggestedPeriodLabel), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.savedLoaded ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("section", _hoisted_6, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_SavedPicker, {
    saved: _ctx.saved,
    current: _ctx.currentSaved,
    login: _ctx.login,
    "can-copy": _ctx.canCopy,
    "menu-sections": _ctx.menuSections,
    onOpen: _cache[3] || (_cache[3] = $event => _ctx.openSaved($event, true)),
    onDeleted: _cache[4] || (_cache[4] = $event => _ctx.savedDeleted($event)),
    onChanged: _cache[5] || (_cache[5] = $event => _ctx.loadSavedList())
  }, null, 8, ["saved", "current", "login", "can-copy", "menu-sections"])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("section", _hoisted_7, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("h3", _hoisted_8, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_Dimensions')) + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_9, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_MetricsCount', _ctx.state.dimensions.length, _ctx.offered.dimensions)), 1)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_DimensionPicker, {
    ref: "dimensionPicker",
    catalog: _ctx.catalog,
    state: _ctx.state,
    limits: _ctx.offered,
    onChange: _cache[6] || (_cache[6] = $event => _ctx.update({
      dimensions: $event
    }))
  }, null, 8, ["catalog", "state", "limits"]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_PivotPicker, {
    catalog: _ctx.catalog,
    state: _ctx.state,
    comparing: _ctx.comparing,
    onChange: _cache[7] || (_cache[7] = $event => _ctx.update($event))
  }, null, 8, ["catalog", "state", "comparing"])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("section", _hoisted_10, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("h3", _hoisted_11, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_Metrics')) + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_12, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.metricsCount), 1)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_MetricPicker, {
    catalog: _ctx.catalog,
    state: _ctx.state,
    "action-scope": _ctx.actionScope,
    "left-out": _ctx.leftOutMetrics,
    limits: _ctx.offered,
    onChange: _cache[8] || (_cache[8] = $event => _ctx.update({
      metrics: $event
    }))
  }, null, 8, ["catalog", "state", "action-scope", "left-out", "limits"])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("section", _hoisted_13, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("h3", _hoisted_14, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_Filters')), 1), _ctx.filterLines.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("ul", _hoisted_15, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.filterLines, (line, i) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
      key: i,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(['fwde-filtersummary__item', {
        'fwde-filtersummary__match': line.join
      }])
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(line.text), 3);
  }), 128))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwde-button fwde-filters__edit",
    "aria-haspopup": "dialog",
    onClick: _cache[9] || (_cache[9] = $event => _ctx.filtersOpen = true)
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(_ctx.filterLines.length ? 'icon-edit' : 'icon-add'),
    "aria-hidden": "true"
  }, null, 2), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.filterLines.length ? 'FeinwerkDataExploration_EditFilters' : 'FeinwerkDataExploration_AddFilter')), 1)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_FilterPanel, {
    open: _ctx.filtersOpen,
    "onUpdate:open": _cache[10] || (_cache[10] = $event => _ctx.filtersOpen = $event),
    catalog: _ctx.catalog,
    state: _ctx.state,
    "action-scope": _ctx.actionScope,
    limits: _ctx.offered,
    onApply: _cache[11] || (_cache[11] = $event => _ctx.update($event))
  }, null, 8, ["open", "catalog", "state", "action-scope", "limits"])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_CompareSetup, {
    segments: _ctx.segmentComparisons,
    periods: _ctx.periodComparisons,
    columns: _ctx.comparison.columns.length,
    "max-columns": _ctx.maxCompareColumns,
    "setup-open": _ctx.setupOpen,
    settled: _ctx.savedLoaded,
    onRemovePeriod: _ctx.removeComparedPeriod
  }, null, 8, ["segments", "periods", "columns", "max-columns", "setup-open", "settled", "onRemovePeriod"]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", _hoisted_16, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwde-button fwde-setup-done__button",
    onClick: _cache[12] || (_cache[12] = (...args) => _ctx.showResult && _ctx.showResult(...args))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ShowResult')), 1)])], 10, _hoisted_4), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", _hoisted_17, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("section", _hoisted_18, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("header", _hoisted_19, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", _hoisted_20, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwde-button fwde-setup-fold",
    "aria-controls": "fwde-setup",
    "aria-expanded": _ctx.setupFolded ? 'false' : 'true',
    onClick: _cache[13] || (_cache[13] = (...args) => _ctx.toggleSetupFold && _ctx.toggleSetupFold(...args))
  }, [_hoisted_22, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_Setup')) + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(_ctx.setupFolded ? 'icon-chevron-right' : 'icon-chevron-left'),
    "aria-hidden": "true"
  }, null, 2)], 8, _hoisted_21), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("h2", {
    ref: "resultTitle",
    class: "fwde-card__title",
    tabindex: "-1"
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.title), 513), _ctx.savedChanged ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_23, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SavedChanged')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_ExplorationToolbar, {
    class: "fwde-card__actions",
    state: _ctx.state,
    view: _ctx.view,
    "can-chart": _ctx.canChart,
    "export-url-for": _ctx.exportUrlFor(),
    onView: _cache[15] || (_cache[15] = $event => _ctx.update({
      view: $event
    }))
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [_ctx.savedLoaded ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_SaveDialog, {
      key: 0,
      ref: "saveDialog",
      class: "fwde-card__save",
      current: _ctx.currentSaved,
      "suggested-name": _ctx.resultName,
      "can-share": _ctx.canShare,
      busy: _ctx.saveBusy,
      error: _ctx.saveError,
      "menu-sections": _ctx.menuSections,
      metrics: _ctx.saveMetrics,
      "history-lost-from": _ctx.historyLostFrom,
      "segment-choice": _ctx.savePanelSegments,
      archivable: _ctx.archivableSetup,
      "fast-only": _ctx.needsFast,
      blocked: _ctx.saveBlocked,
      "daily-sum": _ctx.dailySumOffer,
      onOpen: _cache[14] || (_cache[14] = $event => _ctx.saveError = ''),
      onAddDailySum: _ctx.addDailySum,
      onSave: _ctx.saveExploration,
      onDelete: _ctx.deleteCurrent
    }, null, 8, ["current", "suggested-name", "can-share", "busy", "error", "menu-sections", "metrics", "history-lost-from", "segment-choice", "archivable", "fast-only", "blocked", "daily-sum", "onAddDailySum", "onSave", "onDelete"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]),
    _: 1
  }, 8, ["state", "view", "can-chart", "export-url-for"])]), _ctx.savedLoaded && !_ctx.saved.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_ExampleQuestions, {
    key: 0,
    catalog: _ctx.catalog,
    state: _ctx.state,
    comparing: _ctx.comparing,
    onOpen: _ctx.openExample
  }, null, 8, ["catalog", "state", "comparing", "onOpen"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.savedText ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", _hoisted_24, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.savedText), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.chips || _ctx.fastChip || _ctx.filterChip ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    key: 2,
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(['fwde-card__chips', {
      'fwde-card__chips--narrow': !_ctx.chips && !_ctx.fastChip
    }])
  }, [_ctx.chips ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
    class: "fwde-chip fwde-chip--period",
    title: _ctx.chips.period
  }, [_hoisted_26, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.chips.period), 1)], 8, _hoisted_25), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
    class: "fwde-chip fwde-chip--segment",
    title: _ctx.titleText(_ctx.chips.segment)
  }, [_hoisted_28, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.chips.segment), 1)], 8, _hoisted_27), _ctx.archivedView && _ctx.archivedView.source ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
    key: 0,
    class: "fwde-chip fwde-archived-result",
    title: _ctx.archivedChipTitle
  }, [_hoisted_30, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ArchivedChip')), 1), _ctx.canCalculate ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" · "), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwde-chip__link fwde-archived-raw",
    onClick: _cache[16] || (_cache[16] = $event => _ctx.showReportFigures(false))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ArchivedShowRaw')), 1)], 64)) : _ctx.suggestedPeriod && _ctx.suggestedPeriod.date ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 1
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" · "), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwde-chip__link fwde-suggested-period",
    onClick: _cache[17] || (_cache[17] = $event => _ctx.showFrom(_ctx.suggestedPeriod.date))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.suggestedPeriodLabel), 1)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 8, _hoisted_29)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.fastChip ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
    key: 1,
    class: "fwde-chip fwde-chip--fast",
    title: _ctx.fastChip.title
  }, [_hoisted_32, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.fastChip.text), 1)], 8, _hoisted_31)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.filterChip ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 2,
    type: "button",
    class: "fwde-chip fwde-chip--filters",
    title: _ctx.titleText(_ctx.filterChip.title),
    "aria-haspopup": "dialog",
    onClick: _cache[18] || (_cache[18] = $event => _ctx.filtersOpen = true)
  }, [_hoisted_34, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.filterChip.text), 1)], 8, _hoisted_33)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 2)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", _hoisted_35, [!_ctx.archived ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_RawCoverageWarning, {
    key: 0,
    warning: _ctx.coverageWarning,
    cut: _ctx.coverageCutButton,
    "has-report": _ctx.reportHasMore,
    "report-error": _ctx.reportError,
    onCut: _ctx.showCompleteDays,
    onReport: _cache[19] || (_cache[19] = $event => _ctx.showReportFigures(true))
  }, null, 8, ["warning", "cut", "has-report", "report-error", "onCut"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.largePeriodHint && !_ctx.archived ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 1,
    severity: "warning"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.largePeriodHint), 1)]),
    _: 1
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.shortenedNote ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 2,
    severity: "info"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.shortenedNote), 1)]),
    _: 1
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.archivedView && _ctx.archivedView.pending ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 3,
    severity: "info",
    class: "fwde-archived-pending"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.archivedView.pending) + " ", 1), _ctx.suggestedPeriod && _ctx.suggestedPeriod.date ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 0,
      type: "button",
      class: "fwde-alert-link fwde-suggested-period",
      onClick: _cache[20] || (_cache[20] = $event => _ctx.showFrom(_ctx.suggestedPeriod.date))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.suggestedPeriodLabel), 1)) : _ctx.suggestedPeriod ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 1
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.noSmallerPeriodKey)), 1)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]),
    _: 1
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.archivedView && _ctx.archivedView.earlier ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 4,
    severity: "info",
    class: "fwde-archived-earlier"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_NoteText, {
      note: _ctx.archivedView.earlier,
      onShow: _cache[21] || (_cache[21] = $event => _ctx.showDays($event))
    }, null, 8, ["note"])]),
    _: 1
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.archivedView && _ctx.archivedView.notes.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 5,
    severity: "warning",
    class: "fwde-archived-notes"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("ul", {
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(['fwde-archived-notes__list', {
        'fwde-archived-notes__list--one': _ctx.archivedView.notes.length === 1
      }])
    }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.archivedView.notes, (note, n) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
        key: `archived-note-${n}`,
        class: "fwde-archived-note"
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_NoteText, {
        note: note,
        onShow: _cache[22] || (_cache[22] = $event => _ctx.showDays($event))
      }, null, 8, ["note"]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ') + " "), note.type === 'left_out' && _ctx.dailySumFromArchive ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
        key: 0,
        type: "button",
        class: "fwde-alert-link fwde-archived-dailysum",
        "aria-haspopup": "dialog",
        onClick: _cache[23] || (_cache[23] = (...args) => _ctx.addDailySumAndSave && _ctx.addDailySumAndSave(...args))
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ArchivedAddDailySum')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
    }), 128))], 2)]),
    _: 1
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.error ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 6,
    severity: _ctx.refusal.severity
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.error) + " ", 1), _ctx.withoutFastData ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 0,
      type: "button",
      class: "fwde-alert-link fwde-without",
      onClick: _cache[24] || (_cache[24] = (...args) => _ctx.showWithoutFastData && _ctx.showWithoutFastData(...args))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.withoutLabel(_ctx.withoutFastData.left, _ctx.nameOf)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.shorterPart ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 1,
      type: "button",
      class: "fwde-alert-link fwde-shorter",
      onClick: _cache[25] || (_cache[25] = (...args) => _ctx.showShorterPart && _ctx.showShorterPart(...args))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.shorterPartLabel(_ctx.shorterPart)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.canRetry ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 2,
      type: "button",
      class: "fwde-alert-link fwde-retry",
      onClick: _cache[26] || (_cache[26] = (...args) => _ctx.runAgain && _ctx.runAgain(...args))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_TryAgain')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.archivedAction ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_36, [_ctx.archivedAction === 'open' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 0,
      type: "button",
      class: "fwde-alert-link fwde-archived-report",
      onClick: _cache[27] || (_cache[27] = (...args) => _ctx.openArchivedReport && _ctx.openArchivedReport(...args))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ArchivedOpenReport')), 1)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 1,
      type: "button",
      class: "fwde-alert-link fwde-archived-show",
      disabled: _ctx.placingArchived,
      onClick: _cache[28] || (_cache[28] = (...args) => _ctx.showArchivedReport && _ctx.showArchivedReport(...args))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ArchivedShowAndOpen', _ctx.translate('FeinwerkDataExploration_Explorations'))), 9, _hoisted_37))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.savedSetupBack ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_38, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwde-alert-link fwde-back-to-saved",
      onClick: _cache[29] || (_cache[29] = (...args) => _ctx.backToSavedSetup && _ctx.backToSavedSetup(...args))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ArchivedBackToSaved')), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.refusal.shorter && _ctx.suggestedPeriod ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_39, [_ctx.refusal.shorter === 'offer' && _ctx.suggestedPeriod.date ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 0
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SmallerPeriodHint')) + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwde-alert-link fwde-suggested-period",
      onClick: _cache[30] || (_cache[30] = $event => _ctx.showFrom(_ctx.suggestedPeriod.date))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.suggestedPeriodLabel), 1)], 64)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 1
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.noSmallerPeriodKey)), 1)], 64))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.refusal.place ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_40, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_41, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ArchivedPlaceInMenu')), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]),
    _: 1
  }, 8, ["severity"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.slowHint && !_ctx.archived ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 7,
    severity: "info"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.slowHint), 1)]),
    _: 1
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.suggestedPeriod && _ctx.refusal.separate && !_ctx.archived ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 8,
    severity: "info"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [_ctx.suggestedPeriod.date ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 0
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SmallerPeriodHint')) + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwde-alert-link fwde-suggested-period",
      onClick: _cache[31] || (_cache[31] = $event => _ctx.showFrom(_ctx.suggestedPeriod.date))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.suggestedPeriodLabel), 1)], 64)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 1
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.noSmallerPeriodKey)), 1)], 64)), _ctx.archivedHint && !_ctx.archivedAction ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_42, [_ctx.archivedHint === 'open' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 0,
      type: "button",
      class: "fwde-alert-link fwde-archived-report",
      onClick: _cache[32] || (_cache[32] = (...args) => _ctx.openArchivedReport && _ctx.openArchivedReport(...args))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ArchivedOpenReport')), 1)) : _ctx.archivedHint === 'show' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 1,
      type: "button",
      class: "fwde-alert-link fwde-archived-show",
      disabled: _ctx.placingArchived,
      onClick: _cache[33] || (_cache[33] = (...args) => _ctx.showArchivedReport && _ctx.showArchivedReport(...args))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ArchivedShowAndOpen', _ctx.translate('FeinwerkDataExploration_Explorations'))), 9, _hoisted_43)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_44, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ArchivedPlaceInMenu')), 1))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]),
    _: 1
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_ActivityIndicator, {
    loading: _ctx.loading && !_ctx.columnsOnly,
    "loading-message": _ctx.translate('FeinwerkDataExploration_LoadingExploration')
  }, null, 8, ["loading", "loading-message"]), _ctx.comparing && _ctx.comparison.cut ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 9,
    severity: "info"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.compareLimitText), 1)]),
    _: 1
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.failedColumns.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_FailedColumns, {
    key: 10,
    columns: _ctx.failedColumns,
    shorter: _ctx.shorterPart && _ctx.slowColumn !== null ? _ctx.shorterPartLabel(_ctx.shorterPart) : '',
    slow: _ctx.slowColumn,
    asked: _ctx.retries,
    calculating: _ctx.retrying,
    onRetry: _ctx.retryColumn,
    onShorter: _ctx.showShorterPart
  }, null, 8, ["columns", "shorter", "slow", "asked", "calculating", "onRetry", "onShorter"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), !_ctx.loading && !_ctx.error && _ctx.ownRows && !_ctx.ownRows.length && (!_ctx.archivedView || _ctx.archivedView.emptyLine) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_45, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", _hoisted_46, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.empty.message)), 1), _ctx.empty.editFilters ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 0,
    type: "button",
    class: "fwde-button fwde-empty__edit",
    "aria-haspopup": "dialog",
    onClick: _cache[34] || (_cache[34] = $event => _ctx.filtersOpen = true)
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_EditFilters')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.comparing && _ctx.compareHint && !_ctx.error && _ctx.ownRows && _ctx.ownRows.length && _ctx.view !== 'table' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", _hoisted_47, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.compareHint)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.showsTrend ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 13
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.trendFailures, failure => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
      key: failure.text,
      severity: "warning"
    }, {
      default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(failure.text) + " ", 1), failure.retry ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
        key: 0,
        type: "button",
        class: "fwde-alert-link fwde-retry-trend",
        onClick: _cache[35] || (_cache[35] = (...args) => _ctx.retryTrend && _ctx.retryTrend(...args))
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_TryAgain')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]),
      _: 2
    }, 1024);
  }), 128)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), !_ctx.error && _ctx.ownRows && _ctx.ownRows.length && _ctx.view !== 'table' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_ResultChart, {
    key: 14,
    rows: _ctx.fullRows && _ctx.fullRowsKey === _ctx.lastDefinition ? _ctx.fullRows : _ctx.ownRows,
    "row-limit": _ctx.fullRows && _ctx.fullRowsKey === _ctx.lastDefinition ? _ctx.maxRows : 0,
    state: _ctx.shownState || _ctx.state,
    catalog: _ctx.catalog,
    metric: _ctx.chartMetric,
    "action-scope": _ctx.actionScope,
    "currency-symbol": _ctx.currencySymbol,
    "hour-labels": _ctx.hourLabels,
    "period-days": _ctx.periodDays,
    "chart-type": _ctx.chartType,
    "show-type-switch": _ctx.showTypeSwitch,
    "trend-rows": _ctx.trendRows,
    "trend-loading": _ctx.trendLoading,
    "trend-unit": _ctx.trendUnit,
    "trend-missing": _ctx.trendMissing,
    "trend-cut": _ctx.trendCut,
    "trend-changed": _ctx.trendChanged,
    "max-lines": _ctx.maxTrendLines,
    "compare-columns": _ctx.chartCompareColumns,
    "donut-reason": _ctx.donutReason,
    "others-value": _ctx.donutOthers,
    "others-note": _ctx.donutOthersNote,
    "pivot-values": _ctx.pivotValues,
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
      'fwde-main__stale': _ctx.loading
    }),
    onMetric: _cache[36] || (_cache[36] = $event => _ctx.update({
      chartMetric: $event
    })),
    onChartType: _cache[37] || (_cache[37] = $event => _ctx.update({
      chartType: $event
    }))
  }, null, 8, ["rows", "row-limit", "state", "catalog", "metric", "action-scope", "currency-symbol", "hour-labels", "period-days", "chart-type", "show-type-switch", "trend-rows", "trend-loading", "trend-unit", "trend-missing", "trend-cut", "trend-changed", "max-lines", "compare-columns", "donut-reason", "others-value", "others-note", "pivot-values", "class"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), !_ctx.error && _ctx.ownRows && _ctx.ownRows.length && _ctx.view === 'chart' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", _hoisted_48, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_RowLimit, {
    limit: _ctx.state.limit,
    "max-rows": _ctx.maxRows,
    onLimit: _cache[38] || (_cache[38] = $event => _ctx.update({
      limit: $event
    }))
  }, null, 8, ["limit", "max-rows"])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.comparing && !_ctx.error && _ctx.rows && _ctx.ownRows && _ctx.ownRows.length && _ctx.view !== 'chart' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_CompareTable, {
    key: 16,
    rows: _ctx.rows,
    state: _ctx.state,
    catalog: _ctx.catalog,
    "max-dimensions": _ctx.offered.dimensions,
    columns: _ctx.comparison.columns,
    "column-errors": _ctx.columnErrors,
    "column-warnings": _ctx.coverageColumnWarnings,
    "action-scope": _ctx.actionScope,
    "currency-symbol": _ctx.currencySymbol,
    "visits-log-enabled": _ctx.visitsLogEnabled,
    "visits-log-takes-row": _ctx.visitsLogTakesRow,
    "visits-to-add": _ctx.visitsToAdd,
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
      'fwde-main__stale': _ctx.loading
    }),
    onSort: _ctx.sortBy,
    onFullValues: _cache[40] || (_cache[40] = $event => _ctx.update({
      fullValues: $event
    })),
    onAddVisits: _ctx.addVisits,
    onRowFilter: _ctx.filterToRow,
    onRowBreakdown: _ctx.breakDownRow,
    onRowVisits: _ctx.showRowVisits
  }, {
    limit: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_RowLimit, {
      "after-count": "",
      limit: _ctx.state.limit,
      "max-rows": _ctx.maxRows,
      onLimit: _cache[39] || (_cache[39] = $event => _ctx.update({
        limit: $event
      }))
    }, null, 8, ["limit", "max-rows"])]),
    _: 1
  }, 8, ["rows", "state", "catalog", "max-dimensions", "columns", "column-errors", "column-warnings", "action-scope", "currency-symbol", "visits-log-enabled", "visits-log-takes-row", "visits-to-add", "class", "onSort", "onAddVisits", "onRowFilter", "onRowBreakdown", "onRowVisits"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.pivoting && !_ctx.error && _ctx.rows && _ctx.ownRows && _ctx.ownRows.length && _ctx.view !== 'chart' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_PivotTable, {
    key: 17,
    rows: _ctx.rows,
    state: _ctx.state,
    catalog: _ctx.catalog,
    "max-dimensions": _ctx.offered.dimensions,
    "action-scope": _ctx.actionScope,
    "currency-symbol": _ctx.currencySymbol,
    "visits-log-enabled": _ctx.visitsLogEnabled,
    "visits-log-takes-row": _ctx.visitsLogTakesRow,
    "visits-to-add": _ctx.visitsToAdd,
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
      'fwde-main__stale': _ctx.loading
    }),
    onSort: _ctx.sortBy,
    onFullValues: _cache[42] || (_cache[42] = $event => _ctx.update({
      fullValues: $event
    })),
    onAddVisits: _ctx.addVisits,
    onRowFilter: _ctx.filterToRow,
    onRowBreakdown: _ctx.breakDownRow,
    onRowVisits: _ctx.showRowVisits
  }, {
    limit: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_RowLimit, {
      "after-count": "",
      limit: _ctx.state.limit,
      "max-rows": _ctx.maxRows,
      onLimit: _cache[41] || (_cache[41] = $event => _ctx.update({
        limit: $event
      }))
    }, null, 8, ["limit", "max-rows"])]),
    _: 1
  }, 8, ["rows", "state", "catalog", "max-dimensions", "action-scope", "currency-symbol", "visits-log-enabled", "visits-log-takes-row", "visits-to-add", "class", "onSort", "onAddVisits", "onRowFilter", "onRowBreakdown", "onRowVisits"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), !_ctx.comparing && !_ctx.pivoting && !_ctx.error && _ctx.rows && _ctx.rows.length && _ctx.view !== 'chart' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_ResultTable, {
    key: 18,
    rows: _ctx.rows,
    state: _ctx.shownState || _ctx.state,
    catalog: _ctx.catalog,
    "max-dimensions": _ctx.offered.dimensions,
    "action-scope": _ctx.actionScope,
    "currency-symbol": _ctx.currencySymbol,
    "visits-log-enabled": _ctx.visitsLogEnabled,
    "visits-log-takes-row": _ctx.visitsLogTakesRow,
    "visits-to-add": _ctx.visitsToAdd,
    cut: _ctx.tableCut,
    others: _ctx.others,
    "others-state": _ctx.othersState,
    "show-total": _ctx.showsTotal,
    total: _ctx.total,
    "total-state": _ctx.totalState,
    "filter-blocked": _ctx.archivedOnly ? _ctx.translate('FeinwerkDataExploration_ArchivedNoRowFilter') : '',
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
      'fwde-main__stale': _ctx.loading
    }),
    onSort: _ctx.sortBy,
    onFullValues: _cache[44] || (_cache[44] = $event => _ctx.update({
      fullValues: $event
    })),
    onAddVisits: _ctx.addVisits,
    onRowFilter: _ctx.filterToRow,
    onRowBreakdown: _ctx.breakDownRow,
    onRowVisits: _ctx.showRowVisits,
    onOthersCalculate: _ctx.calculateOthers,
    onTotalCalculate: _cache[45] || (_cache[45] = $event => _ctx.askTotal('user'))
  }, {
    limit: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_RowLimit, {
      "after-count": "",
      limit: _ctx.state.limit,
      "max-rows": _ctx.maxRows,
      onLimit: _cache[43] || (_cache[43] = $event => _ctx.update({
        limit: $event
      }))
    }, null, 8, ["limit", "max-rows"])]),
    _: 1
  }, 8, ["rows", "state", "catalog", "max-dimensions", "action-scope", "currency-symbol", "visits-log-enabled", "visits-log-takes-row", "visits-to-add", "cut", "others", "others-state", "show-total", "total", "total-state", "filter-blocked", "class", "onSort", "onAddVisits", "onRowFilter", "onRowBreakdown", "onRowVisits", "onOthersCalculate"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), !_ctx.error && _ctx.rows ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_FeedbackBar, {
    key: 19,
    "id-site": _ctx.idSite,
    topic: "free_form_table",
    question: _ctx.translate('FeinwerkDataExploration_FeedbackQuestion_free_form_table'),
    feedback: _ctx.feedback
  }, null, 8, ["id-site", "question", "feedback"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), !_ctx.error && _ctx.rows ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_PromoLine, {
    key: 20,
    promo: _ctx.promo,
    "dismiss-label": _ctx.translate('FeinwerkDataExploration_PromoDismiss')
  }, null, 8, ["promo", "dismiss-label"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_PremiumBanner, {
    premium: _ctx.premium,
    label: _ctx.translate('FeinwerkDataExploration_PremiumLabel'),
    "more-label": _ctx.translate('FeinwerkDataExploration_PremiumMore'),
    "dismiss-label": _ctx.translate('FeinwerkDataExploration_PremiumDismiss')
  }, null, 8, ["premium", "label", "more-label", "dismiss-label"])])], 2)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ExplorationPage.vue?vue&type=template&id=d72d0728

// EXTERNAL MODULE: external "CoreHome"
var external_CoreHome_ = __webpack_require__("19dc");

// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/hints.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/** A changed exploration runs after this pause, so a few quick clicks start one request. */
const RUN_DELAY_MS = 400;
/**
 * Whether to warn before exploring: the period has more than a quarter of the visits an
 * exploration may read. Above the threshold the exploration refuses with its own message.
 */
function isLargePeriod(visits, maxVisits) {
  return maxVisits > 0 && visits > maxVisits / 4 && visits <= maxVisits;
}
/**
 * Whether to offer the most recent days that fit: the period has more visits than an exploration
 * reads, or it could not be counted (e.g. longer than an exploration covers).
 */
function needsSmallerPeriod(info, countFailed) {
  // not counted: the website's fast data has the period, whatever its size
  return info ? info.visits !== null && info.visits > info.maxVisits : countFailed;
}
/**
 * Whether "try again" can help: only when the instance was busy or the time limit stopped the
 * query; any other error would come back the same way.
 *
 * @param busy the translated busy message
 * @param timeoutStarts the translated time limit messages up to their number of seconds
 */
function canRetry(message, busy, ...timeoutStarts) {
  return message !== '' && (message === busy || timeoutStarts.some(start => start !== '' && message.startsWith(start)));
}
/**
 * Whether a message is one of the refusals for the period's length or size, by its translated
 * templates (\u0000 where a number goes), also with a sentence after it (why the website's fast
 * data did not answer): such a period is not explored at all.
 */
function isPeriodRefusal(message, templates) {
  return message !== '' && templates.some(template => {
    const pattern = template.split('\u0000').map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[0-9.,\\s\u00a0\u202f\']+');
    return new RegExp(`^${pattern}(?: \\S.*)?$`).test(message);
  });
}
/**
 * The text when even the most recent day is above the visit threshold. A segment does not help (the
 * threshold counts all visits of the period); only the threshold setting does.
 */
function noSmallerPeriodKey(isSuperUser) {
  return isSuperUser ? 'FeinwerkDataExploration_SmallerPeriodNoneSuperUser' : 'FeinwerkDataExploration_SmallerPeriodNone';
}
/**
 * Whether a finished request was slow enough to say how to make it faster: at least 40 % of the
 * time limit and at least 3 seconds; 10 seconds when there is no limit.
 */
function isSlow(elapsedMs, timeoutSeconds) {
  if (timeoutSeconds <= 0) {
    return elapsedMs >= 10000;
  }
  return elapsedMs >= 3000 && elapsedMs >= timeoutSeconds * 400;
}
/**
 * The days "Open in exploration" opened of a report's longer period (fwdeShortened: the range it
 * opened), while the page still shows that range; 0 otherwise, so the note goes once another
 * period is chosen.
 */
function shortenedDays(params) {
  const range = String(params.fwdeShortened || '');
  if (params.period !== 'range' || String(params.date || '') !== range) {
    return 0;
  }
  const [first, last] = range.split(',').map(day => Date.parse(`${day}T00:00:00Z`));
  if (!Number.isFinite(first) || !Number.isFinite(last) || last < first) {
    return 0;
  }
  return Math.round((last - first) / 86400000) + 1;
}
/**
 * A period too long or too large for the page is no failure: the refusal stands in one calm box
 * together with the way out (the most recent days that fit). Other errors stay red.
 *
 * @param refused the error is a refusal for the period
 * @param suggested the shorter period asked for ({} when none fits, null until it is known)
 * @param archivedHint the archived report's hint of the saved exploration ('place': no menu place)
 * @param needsFast the error says that only fast data answers this setup: no failure either, and
 *        no shorter period helps
 */
function refusalBox(refused, suggested, archivedHint, needsFast = false) {
  if (needsFast) {
    return {
      severity: 'info',
      shorter: '',
      place: false,
      separate: false
    };
  }
  if (!refused) {
    return {
      severity: 'danger',
      shorter: '',
      place: false,
      separate: suggested !== null
    };
  }
  let shorter = '';
  if (suggested) {
    shorter = suggested.date ? 'offer' : 'none';
  }
  return {
    severity: 'info',
    shorter,
    place: archivedHint === 'place',
    separate: false
  };
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/setupFold.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/**
 * Wide screens: the setup column can fold away so the result gets the whole width (the narrow
 * screens' Setup button folds it there). The choice is kept per browser. Until the user chose, it
 * starts folded only where it would squeeze the result into the phone layout (MID_PAGE_QUERY).
 */
const KEY = 'fwde.setupFolded';
function browserStorage() {
  try {
    return window.localStorage;
  } catch (e) {
    return null;
  }
}
/** @param squeezed the setup beside the result would leave it too narrow (MID_PAGE_QUERY) */
function setupFolded(storage, squeezed = false) {
  try {
    const choice = storage ? storage.getItem(KEY) : null;
    return choice === null ? squeezed : choice === '1';
  } catch (e) {
    return squeezed;
  }
}
function rememberSetupFolded(storage, folded) {
  try {
    if (!storage) {
      return;
    }
    storage.setItem(KEY, folded ? '1' : '0');
  } catch (e) {
    // private mode or a full storage: the choice lasts for this page only
  }
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/labels.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/** The label columns of the row dimensions, in order (ExplorationDefinition::LABEL_COLUMNS). */
const LABEL_COLUMNS = ['label', 'secondary_label', 'tertiary_label', 'quaternary_label', 'quinary_label'];
/**
 * Below this width (pixels) the page is laid out for phones: a table shows the dimensions of a row
 * in one column, joined as the chart joins them.
 */
const NARROW_WIDTH = 600;
/**
 * The page's one-column layout (phones and tablets, the stylesheet's breakpoint): there a bar's
 * label gets a line of its own above its bar or group of bars, so labels of several dimensions
 * show whole instead of cut beside the bars.
 */
const NARROW_PAGE_QUERY = '(max-width: 960px)';
/**
 * Small laptops and tablets in landscape: beside the setup column the result would be narrower
 * than NARROW_WIDTH, so the setup starts folded there.
 */
const MID_PAGE_QUERY = '(min-width: 961px) and (max-width: 1250px)';
/** Phones: the result's header has room for one line of controls less. */
const PHONE_PAGE_QUERY = '(max-width: 600px)';
/** how the chart and a narrow table join the values of a row's dimensions */
const LABEL_JOIN = ' · ';
/** The label columns of a table with that many row dimensions. */
function labelColumns(dimensionCount) {
  return LABEL_COLUMNS.slice(0, Math.max(1, Math.min(dimensionCount, LABEL_COLUMNS.length)));
}
/** The row metadata of the stored value behind each label column (Explorer::toDataTable). */
const STORED_VALUES = ['fwde_value', 'fwde_value2', 'fwde_value3', 'fwde_value4', 'fwde_value5'];
/** the heading of each dimension group in the dimension lists */
const GROUP_KEYS = {
  acquisition: 'FeinwerkDataExploration_GroupAcquisition',
  visitor: 'FeinwerkDataExploration_GroupVisitor',
  technology: 'FeinwerkDataExploration_GroupTechnology',
  time: 'FeinwerkDataExploration_GroupTime',
  visit: 'FeinwerkDataExploration_GroupVisit',
  behaviour: 'FeinwerkDataExploration_GroupBehaviour',
  custom: 'FeinwerkDataExploration_GroupCustom'
};
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/mediaQuery.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
function matchesMedia(query) {
  return typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
}
/** Calls back whenever the query starts or stops to match; returns what ends it. */
function watchMedia(query, changed) {
  const list = typeof window.matchMedia === 'function' ? window.matchMedia(query) : null;
  if (!list || typeof list.addEventListener !== 'function') {
    return () => undefined;
  }
  const listener = event => changed(event.matches);
  list.addEventListener('change', listener);
  return () => list.removeEventListener('change', listener);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/savedFocus.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/** How long it waits for the new page: a page left meanwhile takes no focus later. */
const WAIT_MS = 30000;
let savedFocus_asked = null;
function decoded(definition) {
  try {
    return decodeURIComponent(definition);
  } catch (e) {
    return definition;
  }
}
/** Remembers the focus for the page that Matomo is about to draw. */
function rememberFocus(focus) {
  savedFocus_asked = {
    focus,
    until: Date.now() + WAIT_MS
  };
}
/** Remembers the focus where the segment changes; with the same one the page stays as it is. */
function rememberSavedFocus(focus, before, after) {
  savedFocus_asked = null;
  if (decoded(typeof before === 'string' ? before : '') !== decoded(after)) {
    rememberFocus(focus);
  }
}
/** The focus the page drawn anew owes the user, once. */
function takeSavedFocus() {
  const focus = savedFocus_asked && Date.now() < savedFocus_asked.until ? savedFocus_asked.focus : null;
  savedFocus_asked = null;
  return focus;
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/comparison.ts

/**
 * The table's columns in Matomo's order (periods outer, segments inner), at most maxColumns. A
 * segment Matomo has no name for (its title is unknownTitle, Matomo's "Unknown") is titled by its
 * definition, as the export names it.
 */
function comparisonColumns(segments, periods, maxColumns, unknownTitle = '') {
  if (!segments.length || !periods.length) {
    return {
      columns: [],
      cut: false,
      leftOut: []
    };
  }
  const all = [];
  const segmentTitle = segment => unknownTitle !== '' && segment.title === unknownTitle && segment.params.segment ? segment.params.segment : segment.title;
  periods.forEach((period, p) => {
    segments.forEach((segment, s) => {
      let kind = 'both';
      let title = segmentTitle(segment);
      if (p === 0 && s === 0) {
        kind = 'own';
        title = periods.length > 1 ? `${title}, ${period.title}` : title;
      } else if (p === 0) {
        kind = 'segment';
      } else if (s === 0) {
        kind = 'period';
        title = period.title;
      } else {
        title = `${title}, ${period.title}`;
      }
      all.push({
        segment: segment.params.segment || '',
        period: period.params.period || '',
        date: period.params.date || '',
        title,
        segmentTitle: segmentTitle(segment),
        periodTitle: periods.length > 1 ? period.title : '',
        kind
      });
    });
  });
  return {
    columns: all.slice(0, maxColumns),
    cut: all.length > maxColumns,
    leftOut: all.slice(maxColumns).map(column => column.title)
  };
}
function isComparing(columns) {
  return columns.length > 1;
}
/**
 * A column's name in the charts (legend, lines, tooltips), the same for every column: "segment,
 * period" while periods are compared, else the segment; both from Matomo's comparison list, as
 * the table's column titles, so a segment never shows once by its name and once by its
 * definition.
 */
function columnLabel(column) {
  const segment = column.segmentTitle || column.title;
  return column.periodTitle ? `${segment}, ${column.periodTitle}` : segment;
}
/**
 * A compared segment's name in parts, with a break chance between them: a segment without a name
 * of its own shows its definition, one long word, which may break after an operator, ";" and ",".
 */
function segmentParts(column) {
  const name = column.segmentTitle || column.title;
  if (!column.segment || name !== column.segment) {
    return [name];
  }
  return name.match(/[\s\S]*?(?:[;,]|[=!<>][=@^$]|[<>])|[\s\S]+$/g) || [name];
}
function valueKey(metric, n) {
  return n === 0 ? metric : `${metric}__c${n}`;
}
function shareKey(metric, n) {
  return `${valueKey(metric, n)}__share`;
}
function changeKey(metric, n) {
  return `${valueKey(metric, n)}__change`;
}
/** The total row, or the row's keys from the API (labels are not unique, e.g. "Unknown"). */
function rowKey(row) {
  if (row.fwde_total) {
    return '\u0000total';
  }
  return typeof row.fwde_key === 'string' ? row.fwde_key : LABEL_COLUMNS.map(column => {
    var _row$column;
    return (_row$column = row[column]) !== null && _row$column !== void 0 ? _row$column : '';
  }).join('\u0000');
}
/**
 * The rows with the response's first comparison column (…__c1) as column n, matched by the rows'
 * keys and the total row; the given rows stay unchanged.
 */
function mergeColumn(rows, response, n) {
  const byKey = new Map(response.map(row => [rowKey(row), row]));
  return rows.map(row => {
    const from = byKey.get(rowKey(row));
    const merged = Object.assign({}, row);
    if (from) {
      Object.keys(from).forEach(key => {
        const match = key.match(/^(.+)__c1(__share|__change)?$/);
        if (match) {
          merged[`${match[1]}__c${n}${match[2] || ''}`] = from[key];
        }
      });
    }
    return merged;
  });
}
/**
 * The comparison columns still to request after the first response (own view and totals): none
 * when the own view has no rows.
 */
function remainingColumns(rows, columns) {
  if (!rows.some(row => !row.fwde_total)) {
    return [];
  }
  return columns.map((c, n) => n).filter(n => n > 0);
}
/** The rows without comparison columns: the first request asks for the own view as its column 1. */
function withoutComparisonColumns(rows) {
  return rows.map(row => {
    const own = {};
    Object.keys(row).forEach(key => {
      if (!/__c\d+(__share|__change)?$/.test(key)) {
        own[key] = row[key];
      }
    });
    return own;
  });
}
/**
 * Requests the comparison columns one after another; stops as soon as a newer setup started
 * (latest() false), so outdated full-size queries are not asked for. A failing column is reported
 * and the next one is still asked for.
 */
function requestColumns(indices, request, latest, onColumn, onError) {
  return indices.reduce((previous, n) => previous.then(() => {
    if (!latest()) {
      return undefined;
    }
    return request(n).then(rows => {
      if (latest()) {
        onColumn(n, rows);
      }
    }).catch(e => {
      if (latest()) {
        onError(n, e);
      }
    });
  }), Promise.resolve());
}
/**
 * What the error of one column can say without the name the server may have put before it ("Column
 * Mobile: ..."): the error itself, then what follows every colon a name could end at, as a name may
 * hold one.
 *
 * @param template the translated sentence with \u0000 for the name and for the error
 */
function columnErrorTexts(error, template) {
  const [before, between] = template.split('\u0000');
  const texts = [error];
  if (!before || !between || !error.startsWith(before)) {
    return texts;
  }
  let at = error.indexOf(between, before.length);
  while (at >= 0) {
    texts.push(error.slice(at + between.length));
    at = error.indexOf(between, at + between.length);
  }
  return texts;
}
/**
 * The error of one column without the name the server may have put before it. The server has words
 * of its own for a period, so a name ends where the table's name of the column or of its segment
 * does, else at the first colon.
 */
function columnMessage(error, template, column) {
  const [before, between] = template.split('\u0000');
  if (!before || !between || !error.startsWith(before)) {
    return error;
  }
  const named = error.slice(before.length);
  const name = [column.title, column.segmentTitle || ''].find(title => title !== '' && named.startsWith(title)) || '';
  const at = named.indexOf(between, name.length);
  return at >= 0 && named.slice(at + between.length) || error;
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/failedRequest.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/** What AjaxHelper makes of a request that failed on its way, in English whatever the language. */
const FAILED_REQUEST = ['Something went wrong', 'Request was possibly aborted'];
/** Matomo's words for a failure the server says nothing about; they ask to try again. */
function unknownError() {
  return Object(external_CoreHome_["translate"])('General_ErrorRequest', ['', '']);
}
/** An error's own words, or the general ones where it has none. */
function wordsOf(message) {
  return message && !FAILED_REQUEST.includes(message) ? message : unknownError();
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/period.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
function toDate(ymd) {
  return new Date(`${ymd}T00:00:00Z`);
}
function toYmd(date) {
  return date.toISOString().substring(0, 10);
}
function addDays(ymd, days) {
  const date = toDate(ymd);
  date.setUTCDate(date.getUTCDate() + days);
  return toYmd(date);
}
function resolveDay(date, today) {
  if (date === 'today' || date === 'now') {
    return today;
  }
  if (date === 'yesterday') {
    return addDays(today, -1);
  }
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null;
}
/**
 * The first day (Y-m-d) of a Matomo period, or null when it cannot be told.
 */
function periodStart(period, date, today) {
  if (period === 'range') {
    const last = /^(last|previous)(\d+)$/.exec(date);
    if (last) {
      const count = Number(last[2]);
      return addDays(today, last[1] === 'last' ? 1 - count : -count);
    }
    return resolveDay(date.split(',')[0], today);
  }
  const day = resolveDay(date, today);
  if (day === null) {
    return null;
  }
  if (period === 'day') {
    return day;
  }
  if (period === 'week') {
    const weekday = (toDate(day).getUTCDay() + 6) % 7; // Monday = 0
    return addDays(day, -weekday);
  }
  if (period === 'month') {
    return `${day.substring(0, 8)}01`;
  }
  if (period === 'year') {
    return `${day.substring(0, 4)}-01-01`;
  }
  return null;
}
function lastDayOfMonth(day) {
  const date = toDate(`${day.substring(0, 8)}01`);
  date.setUTCMonth(date.getUTCMonth() + 1);
  date.setUTCDate(0);
  return toYmd(date);
}
function periodEnd(period, date, start, today) {
  if (period === 'range') {
    const last = /^(last|previous)(\d+)$/.exec(date);
    if (last) {
      return last[1] === 'last' ? today : addDays(today, -1);
    }
    return resolveDay(date.split(',')[1] || '', today);
  }
  if (period === 'day') {
    return start;
  }
  if (period === 'week') {
    return addDays(start, 6);
  }
  if (period === 'year') {
    return `${start.substring(0, 4)}-12-31`;
  }
  return period === 'month' ? lastDayOfMonth(start) : null;
}
/** The last day (Y-m-d) of a Matomo period, also after today; null when it cannot be told. */
function periodLastDay(period, date, today) {
  const start = periodStart(period, date, today);
  return start === null ? null : periodEnd(period, date, start, today);
}
/** the most days a chart lists one by one: ten years */
const MOST_DAYS = 3660;
/**
 * Every day (Y-m-d) of a Matomo period up to today, or null when it cannot be told (or is longer
 * than ten years).
 */
function period_periodDays(period, date, today) {
  const start = periodStart(period, date, today);
  const end = start === null ? null : periodEnd(period, date, start, today);
  if (start === null || end === null) {
    return null;
  }
  const last = end < today ? end : today;
  const days = [];
  for (let day = start; day <= last; day = addDays(day, 1)) {
    if (days.length >= MOST_DAYS) {
      return null;
    }
    days.push(day);
  }
  return days;
}
/**
 * A date range from the given day to the end of the period (for "show from the first complete
 * day"), or null when the period cannot be read or ends before that day.
 */
function rangeFromDay(period, date, day, today) {
  const start = periodStart(period, date, today);
  const end = start === null ? null : periodEnd(period, date, start, today);
  if (start === null || end === null) {
    return null;
  }
  const last = end < today ? end : today;
  return last < day ? null : `${day},${last}`;
}
/** Whether the period starts before the earliest complete day of raw data. */
function startsBefore(period, date, earliest, today) {
  const start = periodStart(period, date, today);
  return earliest !== null && start !== null && start < earliest;
}
/** Whether a range ("from,to") begins with the period or before it, so it leaves out no day. */
function coversStart(range, period, date, today) {
  const start = periodStart(period, date, today);
  return !!range && start !== null && range.split(',')[0] <= start;
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/pageHints.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */





/** The hints both exploration pages (free-form table, funnel) show around their result. */
/** Before exploring a period with many visits; '' when it is small enough. */
function largePeriodHint(info) {
  if (!info || info.visits === null || !isLargePeriod(info.visits, info.maxVisits)) {
    return '';
  }
  const visits = external_CoreHome_["NumberFormatter"].formatNumber(info.visits, 0, 0);
  return info.timeoutSeconds > 0 ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_LargePeriodHint', visits, String(info.timeoutSeconds)) : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_LargePeriodHintNoLimit', visits);
}
/** After a slow result; '' otherwise. */
function slowHint(elapsedMs, info, loading, error) {
  const timeout = info ? info.timeoutSeconds : 0;
  if (loading || error || elapsedMs === null || !isSlow(elapsedMs, timeout)) {
    return '';
  }
  const seconds = external_CoreHome_["NumberFormatter"].formatNumber(elapsedMs / 1000, 0, 0);
  return timeout > 0 ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_SlowQueryHint', seconds, String(timeout)) : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_SlowQueryHintNoLimit', seconds);
}
function suggestedPeriodLabel(days) {
  return days === 1 ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_LoadLastDay') : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_LoadLastDays', String(days));
}
/** The button that loads only the end of the period. */
function shorterPartLabel(part) {
  if (part.unit === 'months') {
    return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ShorterMonths', String(part.count));
  }
  return part.count === 1 ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ShorterDay') : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ShorterDays', String(part.count));
}
/**
 * The fast data stopped at its time limit or had too little memory, for the table or for a column
 * (whose error names it first): a shorter period helps.
 */
function fastDataTooSlow(error) {
  const [timeout] = Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ErrorFastTimeout', '\u0000').split('\u0000');
  return error.includes(timeout) || error.includes(Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ErrorFastMemory'));
}
/** The server was busy or stopped the request at its time or memory limit. */
function stoppedByServer(error) {
  const start = key => {
    const message = Object(external_CoreHome_["translate"])(key, '\u0000');
    return message.includes('\u0000') ? message.slice(0, message.indexOf('\u0000')) : '';
  };
  return canRetry(error, Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ErrorBusy'),
  // both role variants of the time limit message start with the same sentence
  start('FeinwerkDataExploration_ErrorTimeout'), start('FeinwerkDataExploration_ErrorFastTimeout'), Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ErrorFastMemory'));
}
/** A busy or timed-out request may be tried again, and one that failed on its way. */
function retryAllowed(error) {
  return stoppedByServer(error) || error === unknownError();
}
/** Matomo's words around the name of a compared column and its error. */
function columnTemplate() {
  return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ErrorComparisonColumn', '\u0000', '\u0000');
}
/** What a compared column failed with, without its name: the box names it. */
function columnFailure(error, column) {
  const template = columnTemplate();
  return columnErrorTexts(error, template).find(retryAllowed) || columnMessage(error, template, column);
}
/** more names of one kind are counted instead: the link stays one a reader takes in at a glance */
const NAMED = 3;
/** what goes, each as it stands after "without" */
function leftOutNames(left, nameOf) {
  const names = left.dimensions.map(nameOf);
  if (left.metrics.length > NAMED) {
    names.push(Object(external_CoreHome_["translate"])('FeinwerkDataExploration_LeftOutLastMetrics', String(left.metrics.length)));
  } else {
    names.push(...left.metrics.map(nameOf));
  }
  // "the last condition" would point at another one where those on a dimension go too
  if (left.conditionsOn.length > NAMED || left.last && left.conditionsOn.length) {
    names.push(Object(external_CoreHome_["translate"])('FeinwerkDataExploration_LeftOutConditions', String(left.conditions)));
    return names;
  }
  left.conditionsOn.forEach(([id, count]) => names.push(count > 1 ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_LeftOutConditionsOn', nameOf(id)) : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_LeftOutConditionOn', nameOf(id))));
  if (left.last) {
    names.push(left.last > 1 ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_LeftOutLastConditions', String(left.last)) : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_LeftOutLastCondition'));
  }
  return names;
}
/** The link to the table without what only fast data answers: it names everything that goes. */
function withoutLabel(left, nameOf) {
  const names = leftOutNames(left, nameOf);
  const last = names[names.length - 1];
  return names.length > 1 ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ShowWithoutDimensions', names.slice(0, -1).join(', '), last) : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ShowWithoutDimension', last);
}
/** The exploration was refused for its period: too long, or too many visits. */
function periodRefused(error) {
  const marker = '\u0000';
  const keys = ['ErrorPeriodTooLong', 'ErrorPeriodTooLongSuperUser', 'ErrorTooManyVisits', 'ErrorTooManyVisitsSuperUser', 'ErrorLongPeriodTooManyVisits', 'ErrorLongPeriodTooManyVisitsSuperUser'];
  return isPeriodRefusal(error, keys.map(key => Object(external_CoreHome_["translate"])(`FeinwerkDataExploration_${key}`, marker, marker)));
}
/** The setup asks more than Matomo's tables answer, and the fast data did not answer it. */
function fastDataMissed(error) {
  return error.includes(Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ErrorNeedsFastData', '').trim());
}
/**
 * The archived result of a saved exploration answers in place of a live run that was refused for
 * its period, stopped at the time limit or found the server busy (as its report does).
 */
function archiveAnswers(error) {
  return periodRefused(error) || stoppedByServer(error);
}
function noSmallerPeriodKeyForUser() {
  const {
    piwik
  } = window;
  return noSmallerPeriodKey(!!(piwik && piwik.hasSuperUserAccess));
}
function pageHints_today() {
  return new Date().toISOString().substring(0, 10);
}
/** The part of the period that still has raw data, null when all of it has. */
function rawDataRange(rawDataFrom) {
  if (!rawDataFrom) {
    return null;
  }
  const parsed = external_CoreHome_["MatomoUrl"].parsed.value;
  return rangeFromDay(String(parsed.period), String(parsed.date), rawDataFrom, pageHints_today());
}
/** The period starts before the first day with complete raw data. */
function showsRawDataWarning(rawDataFrom) {
  const parsed = external_CoreHome_["MatomoUrl"].parsed.value;
  return startsBefore(String(parsed.period), String(parsed.date), rawDataFrom, pageHints_today());
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/NoteText.vue?vue&type=template&id=dbc30f42

const NoteTextvue_type_template_id_dbc30f42_hoisted_1 = {
  class: "fwde-note"
};
const NoteTextvue_type_template_id_dbc30f42_hoisted_2 = ["aria-label", "onClick"];
const NoteTextvue_type_template_id_dbc30f42_hoisted_3 = {
  key: 1
};
const NoteTextvue_type_template_id_dbc30f42_hoisted_4 = {
  key: 0,
  class: "fwde-period-links"
};
const NoteTextvue_type_template_id_dbc30f42_hoisted_5 = ["onClick"];
function NoteTextvue_type_template_id_dbc30f42_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", NoteTextvue_type_template_id_dbc30f42_hoisted_1, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.parts, (part, n) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: n
    }, [part.days ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 0,
      type: "button",
      class: "fwde-alert-link fwde-alert-link--named",
      "aria-label": _ctx.labelOf(part.days),
      onClick: $event => _ctx.$emit('show', part.days)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part.text), 9, NoteTextvue_type_template_id_dbc30f42_hoisted_2)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", NoteTextvue_type_template_id_dbc30f42_hoisted_3, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part.text), 1))], 64);
  }), 128))]), _ctx.below.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", NoteTextvue_type_template_id_dbc30f42_hoisted_4, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.below, link => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: link.text,
      type: "button",
      class: "fwde-alert-link",
      onClick: $event => _ctx.$emit('show', link.days)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(link.text), 9, NoteTextvue_type_template_id_dbc30f42_hoisted_5);
  }), 128))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/NoteText.vue?vue&type=template&id=dbc30f42

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/NoteText.vue?vue&type=script&lang=ts

function areSame(one, other) {
  return !!other && one[0] === other[0] && one[1] === other[1];
}
/* harmony default export */ var NoteTextvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    note: {
      type: Object,
      required: true
    }
  },
  emits: ['show'],
  computed: {
    parts() {
      return this.note.parts || [{
        text: this.note.text
      }];
    },
    below() {
      return (this.note.links || []).filter(link => !this.parts.some(part => areSame(link.days, part.days)));
    }
  },
  methods: {
    /** what the link does, in words: its text is the days alone */
    labelOf(days) {
      var _find;
      return (_find = (this.note.links || []).find(link => areSame(link.days, days))) === null || _find === void 0 ? void 0 : _find.text;
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/NoteText.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/NoteText.vue



NoteTextvue_type_script_lang_ts.render = NoteTextvue_type_template_id_dbc30f42_render

/* harmony default export */ var NoteText = (NoteTextvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/RawCoverageWarning.vue?vue&type=template&id=74a01d2a

const RawCoverageWarningvue_type_template_id_74a01d2a_hoisted_1 = {
  key: 0,
  class: "fwde-rawcoverage"
};
const RawCoverageWarningvue_type_template_id_74a01d2a_hoisted_2 = {
  class: "fwde-rawcoverage__intro"
};
const RawCoverageWarningvue_type_template_id_74a01d2a_hoisted_3 = {
  key: 0,
  class: "fwde-rawcoverage__lines browser-default"
};
const RawCoverageWarningvue_type_template_id_74a01d2a_hoisted_4 = {
  key: 1,
  class: "fwde-rawcoverage__failed",
  role: "alert"
};
const RawCoverageWarningvue_type_template_id_74a01d2a_hoisted_5 = {
  key: 2,
  class: "fwde-period-links"
};
const RawCoverageWarningvue_type_template_id_74a01d2a_hoisted_6 = ["title"];
const RawCoverageWarningvue_type_template_id_74a01d2a_hoisted_7 = {
  key: 1,
  class: "fwde-rawcoverage__before"
};
function RawCoverageWarningvue_type_template_id_74a01d2a_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_Alert = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("Alert");
  return _ctx.warning.intro || _ctx.warning.beforeData ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", RawCoverageWarningvue_type_template_id_74a01d2a_hoisted_1, [_ctx.warning.intro ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 0,
    severity: "warning"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", RawCoverageWarningvue_type_template_id_74a01d2a_hoisted_2, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.warning.intro), 1), _ctx.warning.lines.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("ul", RawCoverageWarningvue_type_template_id_74a01d2a_hoisted_3, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.warning.lines, line => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
        key: line
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(line), 1);
    }), 128))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.hasReport && _ctx.reportError ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", RawCoverageWarningvue_type_template_id_74a01d2a_hoisted_4, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_RawCoverageReportFailed', _ctx.reportError)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.hasReport || _ctx.cut ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", RawCoverageWarningvue_type_template_id_74a01d2a_hoisted_5, [_ctx.hasReport ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 0,
      type: "button",
      class: "fwde-alert-link fwde-rawcoverage__report",
      onClick: _cache[0] || (_cache[0] = $event => _ctx.$emit('report'))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_RawCoverageShowReport')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.cut ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 1,
      type: "button",
      class: "fwde-alert-link fwde-rawcoverage__cut",
      title: _ctx.cut.title || undefined,
      onClick: _cache[1] || (_cache[1] = $event => _ctx.$emit('cut'))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.cut.label), 9, RawCoverageWarningvue_type_template_id_74a01d2a_hoisted_6)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]),
    _: 1
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.warning.beforeData ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", RawCoverageWarningvue_type_template_id_74a01d2a_hoisted_7, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.warning.beforeData), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/RawCoverageWarning.vue?vue&type=template&id=74a01d2a

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/RawCoverageWarning.vue?vue&type=script&lang=ts


/* harmony default export */ var RawCoverageWarningvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    Alert: external_CoreHome_["Alert"]
  },
  props: {
    warning: {
      type: Object,
      required: true
    },
    /**
     * the button that cuts every affected period by the same days, null when no cut keeps a day:
     * its label names the cut, its title the new periods
     */
    cut: {
      type: Object,
      default: null
    },
    /** the saved exploration's report has more of the period's days than the raw data */
    hasReport: {
      type: Boolean,
      default: false
    },
    /** why the report's figures did not come when they were asked for ('' when they were not) */
    reportError: {
      type: String,
      default: ''
    }
  },
  emits: ['cut', 'report'],
  setup() {
    return {
      translate: external_CoreHome_["translate"]
    };
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/RawCoverageWarning.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/RawCoverageWarning.vue



RawCoverageWarningvue_type_script_lang_ts.render = RawCoverageWarningvue_type_template_id_74a01d2a_render

/* harmony default export */ var RawCoverageWarning = (RawCoverageWarningvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/RowLimit.vue?vue&type=template&id=8aa79c58

const RowLimitvue_type_template_id_8aa79c58_hoisted_1 = ["aria-label", "value"];
const RowLimitvue_type_template_id_8aa79c58_hoisted_2 = ["value"];
function RowLimitvue_type_template_id_8aa79c58_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("label", {
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(['fwde-rowlimit', {
      'fwde-rowlimit--after': _ctx.afterCount
    }])
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.afterCount ? 'FeinwerkDataExploration_RowsShow' : 'FeinwerkDataExploration_Rows')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("select", {
    class: "browser-default fwde-select",
    "aria-label": _ctx.afterCount ? _ctx.translate('FeinwerkDataExploration_RowsShowLabel') : undefined,
    value: String(_ctx.limit),
    onChange: _cache[0] || (_cache[0] = (...args) => _ctx.onChange && _ctx.onChange(...args))
  }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.options, option => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("option", {
      key: option,
      value: String(option)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(option), 9, RowLimitvue_type_template_id_8aa79c58_hoisted_2);
  }), 128))], 40, RowLimitvue_type_template_id_8aa79c58_hoisted_1)], 2);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/RowLimit.vue?vue&type=template&id=8aa79c58

// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/metricMeta.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
const META = {
  nb_visits: ['count', 'sum'],
  nb_uniq_visitors: ['count', 'distinct'],
  sum_daily_nb_uniq_visitors: ['count', 'distinct'],
  nb_actions: ['count', 'sum'],
  bounce_rate: ['rate', 'ratio'],
  avg_time_on_site: ['seconds', 'average'],
  nb_actions_per_visit: ['number', 'average'],
  max_actions: ['count', 'max'],
  sum_visit_length: ['seconds', 'sum'],
  nb_conversions: ['count', 'sum'],
  conversion_rate: ['rate', 'ratio'],
  revenue: ['money', 'sum'],
  nb_visits_converted: ['count', 'sum'],
  revenue_per_visit: ['money', 'average'],
  nb_pageviews: ['count', 'sum'],
  nb_uniq_pageviews: ['count', 'distinct'],
  nb_events: ['count', 'sum'],
  sum_event_value: ['number', 'sum'],
  avg_event_value: ['number', 'average'],
  nb_downloads: ['count', 'sum'],
  nb_outlinks: ['count', 'sum'],
  nb_searches: ['count', 'sum']
};
const GOAL_METRICS = {
  goal: {
    nb_conversions: ['count', 'sum'],
    conversion_rate: ['rate', 'ratio'],
    revenue: ['money', 'sum']
  },
  ecommerceOrder: {
    nb_conversions: ['count', 'sum'],
    revenue: ['money', 'sum'],
    items: ['count', 'sum'],
    avg_order_revenue: ['money', 'average'],
    conversion_rate: ['rate', 'ratio']
  },
  ecommerceAbandonedCart: {
    nb_conversions: ['count', 'sum'],
    revenue: ['money', 'sum']
  }
};
const GOAL_ID = /^goal_(\d+|ecommerceOrder|ecommerceAbandonedCart)_([a-z_]+)$/;
/** Unit and aggregation of a metric, null for an unknown id. */
function metricMeta(id) {
  let entry = META[id];
  if (!entry) {
    const match = id.match(GOAL_ID);
    if (match) {
      entry = GOAL_METRICS[/^\d+$/.test(match[1]) ? 'goal' : match[1]][match[2]];
    }
  }
  return entry ? {
    unit: entry[0],
    aggregation: entry[1]
  } : null;
}
/** A fraction from 0 to 1: shown and entered in percent. */
function isRate(id) {
  var _metricMeta;
  return ((_metricMeta = metricMeta(id)) === null || _metricMeta === void 0 ? void 0 : _metricMeta.unit) === 'rate';
}
/** An amount in the website's currency. */
function isMoney(id) {
  var _metricMeta2;
  return ((_metricMeta2 = metricMeta(id)) === null || _metricMeta2 === void 0 ? void 0 : _metricMeta2.unit) === 'money';
}
/** A duration in seconds: shown as time, entered in seconds. */
function isSeconds(id) {
  var _metricMeta3;
  return ((_metricMeta3 = metricMeta(id)) === null || _metricMeta3 === void 0 ? void 0 : _metricMeta3.unit) === 'seconds';
}
/** Counts and sums: a share of the column total and a bar in the cell make sense. */
function hasShare(id) {
  var _metricMeta4;
  const aggregation = (_metricMeta4 = metricMeta(id)) === null || _metricMeta4 === void 0 ? void 0 : _metricMeta4.aggregation;
  return aggregation === 'sum' || aggregation === 'distinct';
}
/** A missing row or point counts 0 (counts and sums); rates, averages and maxima leave a gap. */
function metricMeta_zeroForMissing(id) {
  return hasShare(id);
}
/** Whole numbers (counts, seconds, maxima): an axis steps by whole numbers. */
function isInteger(id) {
  const meta = metricMeta(id);
  return meta !== null && (meta.unit === 'count' || meta.unit === 'seconds' || meta.aggregation === 'max');
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/filterGroups.ts


/** the most conditions a link keeps, in all groups together (setupLimits.ts: what is offered) */
const MAX_FILTERS = 20;
const MAX_GROUPS = 5;
/** Long enough for a stored URL ("filter to this value" in the row menu). */
const MAX_FILTER_TEXT = 1000;
/** the longest regular expression of "matches" */
const MAX_PATTERN = 200;
/** in the order the filter panel offers them: each condition next to its negation */
const TEXT_OPERATORS = ['contains', 'notContains', 'equals', 'notEquals', 'startsWith', 'notStartsWith', 'endsWith', 'notEndsWith', 'matches', 'empty', 'notEmpty'];
/**
 * conditions without a value ("is empty", "is not empty"): empty is what the table shows as
 * "... not defined" or "Unknown"
 */
const VALUELESS_OPERATORS = ['empty', 'notEmpty'];
const NUMBER_OPERATORS = ['gt', 'gte', 'lt', 'lte'];
/**
 * conditions on values ticked in a list, kept as their codes joined by ",": "is one of", "is none
 * of", for a dimension the plugin knows every value of. The server turns a text condition on such a
 * dimension into them when it is saved.
 */
const CODE_OPERATORS = ['in', 'notIn'];
/**
 * The dimension a condition is about: the one shown in its label column, or the one its target
 * names (a dimension the table does not show); a metric's target comes back as it is.
 */
function filterDimension(target, dimensions) {
  const column = LABEL_COLUMNS.indexOf(target);
  return column < 0 ? target : dimensions[column] || '';
}
/**
 * Whether a condition can be applied.
 *
 * @param dimensions the table's dimensions
 * @param known every dimension a condition may name by its id without being shown (none: only the
 *        table's own columns)
 */
function isValidFilter(filter, dimensions, metrics, known = []) {
  const onDimension = labelColumns(dimensions.length).includes(filter.target) || known.includes(filter.target);
  if (VALUELESS_OPERATORS.includes(filter.operator)) {
    return onDimension;
  }
  if (TEXT_OPERATORS.includes(filter.operator)) {
    const text = filter.value.trim();
    const max = filter.operator === 'matches' ? MAX_PATTERN : MAX_FILTER_TEXT;
    return onDimension && text !== '' && text.length <= max;
  }
  if (NUMBER_OPERATORS.includes(filter.operator)) {
    return metrics.includes(filter.target) && filter.value.trim() !== '' && Number.isFinite(Number(filter.value));
  }
  if (CODE_OPERATORS.includes(filter.operator)) {
    // the server keeps the codes the dimension has
    return onDimension && filter.value.trim() !== '';
  }
  return false;
}
/**
 * Whether a condition is about a number (a metric): it picks rows, while total rows count every
 * row the text conditions let through
 */
function hasNumberCondition(filters) {
  return filters.some(filter => NUMBER_OPERATORS.includes(filter.operator));
}
const GROUP_PREFIX = /^(all|any):/;
/**
 * One condition "target~operator~value" with the value URI-encoded; only the first two "~"
 * separate.
 */
function parseCondition(entry) {
  const first = entry.indexOf('~');
  const second = first < 0 ? -1 : entry.indexOf('~', first + 1);
  if (second < 0) {
    return null;
  }
  try {
    const operator = entry.substring(first + 1, second);
    return {
      target: entry.substring(0, first),
      operator,
      // "is empty" and "is not empty" have no value; one in the link is ignored
      value: VALUELESS_OPERATORS.includes(operator) ? '' : decodeURIComponent(entry.substring(second + 1))
    };
  } catch (e) {
    return null;
  }
}
/**
 * The filters of a link: groups joined by "|", each "[any:]condition;condition" ("all" without a
 * prefix), fwdeMatch the switch between the groups. A value with neither "|" nor a prefix is a
 * link from before filter groups: one group whose switch is fwdeMatch. Broken conditions, the
 * groups they empty and what passes the limits are dropped. A condition that names a dimension of
 * the table by its id gets the dimension's label column.
 *
 * @param known the ids of every dimension, for conditions on ones the table does not show
 */
function parseFilterParam(value, match, dimensions, metrics, known = []) {
  const raw = String(value || '');
  const parts = raw === '' ? [] : raw.split('|');
  const legacy = parts.length === 1 && !GROUP_PREFIX.test(parts[0]);
  const filters = [];
  const groupMatch = [];
  parts.forEach(part => {
    const prefix = part.match(GROUP_PREFIX);
    let switchValue = prefix && prefix[1] === 'any' ? 'any' : 'all';
    if (legacy) {
      switchValue = match === 'any' ? 'any' : 'all';
    }
    if (groupMatch.length >= MAX_GROUPS) {
      return;
    }
    const group = groupMatch.length;
    let kept = 0;
    (prefix ? part.substring(prefix[0].length) : part).split(';').forEach(entry => {
      const condition = parseCondition(entry);
      if (condition && filters.length < MAX_FILTERS && isValidFilter(condition, dimensions, metrics, known)) {
        const shown = dimensions.indexOf(condition.target);
        filters.push(Object.assign(Object.assign({}, condition), {}, {
          target: shown < 0 ? condition.target : LABEL_COLUMNS[shown],
          value: condition.value.trim(),
          group
        }));
        kept += 1;
      }
    });
    if (kept) {
      groupMatch.push(switchValue);
    }
  });
  return {
    filters,
    groupMatch,
    match: !legacy && groupMatch.length > 1 && match === 'any' ? 'any' : 'all'
  };
}
/**
 * The conditions after the dimensions changed from `before` to `after`: a condition on a dimension
 * column goes with its dimension (to the column where it is now); when the dimension left, it stays
 * as a condition on a dimension the table does not show where that works (`hidden`), else it goes
 * away. A condition on a dimension not shown moves into its column once the table shows it;
 * conditions on metrics stay. Without this, replacing a dimension in its place would apply its
 * conditions to the new one ("Browser is Safari" becoming "Country is Safari").
 */
function filtersFollowDimensions(filters, before, after, hidden = false) {
  const result = [];
  filters.forEach(filter => {
    const wasShown = LABEL_COLUMNS.includes(filter.target);
    const dimension = filterDimension(filter.target, before);
    const column = after.indexOf(dimension);
    if (column >= 0) {
      result.push(Object.assign(Object.assign({}, filter), {}, {
        target: LABEL_COLUMNS[column]
      }));
    } else if (!wasShown || hidden && dimension !== '') {
      result.push(Object.assign(Object.assign({}, filter), {}, {
        target: dimension
      }));
    }
  });
  return result;
}
/**
 * The conditions (by index) on a dimension the table does not show that are the alternative to a
 * condition on a number: in a group on "any", or in any group while the groups are on "any". Such a
 * filter cannot be answered: numbers are tested on the finished rows, which know nothing of that
 * dimension (FilterClauses in PHP).
 */
function hiddenBesideNumber(filters, groupMatch, match) {
  const isNumber = filter => NUMBER_OPERATORS.includes(filter.operator);
  const groups = new Set(filters.map(filter => filter.group));
  const anyGroup = match === 'any' && groups.size > 1;
  return filters.map((_, index) => index).filter(index => {
    const {
      target,
      group
    } = filters[index];
    return !isNumber(filters[index]) && !LABEL_COLUMNS.includes(target) && filters.some(other => isNumber(other) && (anyGroup || other.group === group && groupMatch[group] === 'any'));
  });
}
/** The groups in order, each with its switch and its conditions. */
function groupsOf(filters, groupMatch) {
  const indexes = [...new Set(filters.map(f => f.group))].sort((a, b) => a - b);
  return indexes.map(group => ({
    match: groupMatch[group] === 'any' ? 'any' : 'all',
    filters: filters.filter(f => f.group === group)
  }));
}
/** fwdeFilters of the link (the new form only: an "any" group carries its prefix). */
function filterParam(filters, groupMatch) {
  return groupsOf(filters, groupMatch).map(group => (group.match === 'any' ? 'any:' : '') + group.filters.map(f => `${f.target}~${f.operator}~${encodeURIComponent(f.value)}`).join(';')).join('|');
}
/** fwdeMatch of the link: "any" only between two groups or more. */
function matchParam(filters, match) {
  return match === 'any' && groupsOf(filters, []).length > 1 ? 'any' : '';
}
/** The API's filterGroups (rates as fractions), null without filters. */
function filterGroupsDefinition(state) {
  if (!state.filters.length) {
    return null;
  }
  return {
    match: state.match,
    groups: groupsOf(state.filters, state.groupMatch).map(group => ({
      match: group.match,
      filters: group.filters.map(f => {
        let {
          value
        } = f;
        if (NUMBER_OPERATORS.includes(f.operator)) {
          // rates are shown and entered in percent, sent as fractions
          value = isRate(f.target) ? Number(f.value) / 100 : Number(f.value);
        }
        return {
          target: f.target,
          operator: f.operator,
          value
        };
      })
    }))
  };
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/pivot.ts
/** How many of the pivot's values become columns (ExplorationDefinition::PIVOT_LIMITS). */
const PIVOT_LIMITS = [3, 5, 10];
const PIVOT_DEFAULT_LIMIT = 5;
/** pivot values times metrics (ExplorationDefinition::MAX_PIVOT_CELLS) */
const MAX_PIVOT_CELLS = 60;
/** dimensions that cannot be the pivot: too many values (they serve as row dimensions) */
const NO_PIVOT = ['date', 'hour'];
/** the pivot that shows all its seven values, in weekday order */
const PIVOT_WEEKDAY = 'weekday';
/** The columns per metric a pivot makes: Weekday its seven days, otherwise its limit. */
function pivotColumns(pivot, limit) {
  if (!pivot) {
    return 0;
  }
  return pivot === PIVOT_WEEKDAY ? 7 : limit;
}
/** Whether two dimensions can be in one table: action dimensions need an action kind in common. */
function commonActions(a, b) {
  return !a || !b || !a.kinds.length || !b.kinds.length || a.kinds.some(kind => b.kinds.includes(kind));
}
/**
 * The pivot of a link or saved exploration, as the server reads a saved state
 * (SavedStateDefinition::pivot): dropped when its dimension is unknown, a row dimension, Date or
 * Hour, or (Weekday) when its seven days pass the cell limit; a limit other than 3, 5 or 10 is 5,
 * then the largest that keeps the cells within the limit.
 */
function parsePivot(rawPivot, rawLimit, dimensions, metricCount, catalog) {
  const none = {
    pivot: null,
    pivotLimit: PIVOT_DEFAULT_LIMIT
  };
  const id = String(rawPivot || '');
  if (!id || dimensions.includes(id) || NO_PIVOT.includes(id) || !catalog.dimensions.some(d => d.id === id)) {
    return none;
  }
  if (id === PIVOT_WEEKDAY) {
    return 7 * metricCount <= MAX_PIVOT_CELLS ? {
      pivot: id,
      pivotLimit: PIVOT_DEFAULT_LIMIT
    } : none;
  }
  const asked = Number(rawLimit);
  const limit = PIVOT_LIMITS.includes(asked) ? asked : PIVOT_DEFAULT_LIMIT;
  const fitting = [...PIVOT_LIMITS].reverse().find(option => option <= limit && option * metricCount <= MAX_PIVOT_CELLS);
  return fitting ? {
    pivot: id,
    pivotLimit: fitting
  } : none;
}
/**
 * Why a dimension cannot be the pivot (translation key), or null: a row dimension, Date or Hour,
 * an action dimension without actions in common with the row dimensions, a Weekday whose seven
 * days pass the cell limit.
 */
function pivotReasons(state, catalog) {
  const rows = catalog.dimensions.filter(d => state.dimensions.includes(d.id));
  const reasons = {};
  catalog.dimensions.forEach(dimension => {
    let reason = null;
    if (state.dimensions.includes(dimension.id)) {
      reason = 'FeinwerkDataExploration_ReasonAlreadyChosen';
    } else if (NO_PIVOT.includes(dimension.id)) {
      reason = 'FeinwerkDataExploration_ReasonPivotTime';
    } else if (rows.some(row => !commonActions(row, dimension))) {
      reason = 'FeinwerkDataExploration_ReasonNoCommonActions';
    } else if (dimension.id === PIVOT_WEEKDAY && 7 * state.metrics.length > MAX_PIVOT_CELLS) {
      reason = 'FeinwerkDataExploration_ReasonPivotCells';
    }
    reasons[dimension.id] = reason;
  });
  return reasons;
}
/** Why a number of pivot values cannot be chosen (translation key), or null. */
function pivotLimitReasons(state) {
  const reasons = {};
  PIVOT_LIMITS.forEach(limit => {
    reasons[limit] = limit * state.metrics.length > MAX_PIVOT_CELLS ? 'FeinwerkDataExploration_ReasonPivotCells' : null;
  });
  return reasons;
}
/** The pivot of a getExploration result: its total row's fwde_pivot, the rows without it. */
function parsePivotResult(rows) {
  const total = rows.find(row => row.fwde_total) || null;
  const pivot = total ? total.fwde_pivot : undefined;
  return {
    dimension: pivot && pivot.dimension ? String(pivot.dimension) : null,
    values: pivot && Array.isArray(pivot.values) ? pivot.values.map(value => ({
      label: String(value.label),
      value: value.value,
      segment: value.segment || null
    })) : [],
    others: !!(pivot && pivot.others),
    total,
    rows: rows.filter(row => !row.fwde_total)
  };
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/setupLimits.ts


/** What Matomo's own tables answer (ExplorationDefinition::LIVE_* in PHP). */
const LIVE_LIMITS = {
  dimensions: 3,
  metrics: 10,
  filters: 10,
  hidden: false
};
/**
 * The most any exploration holds, answered from fast data only (ExplorationDefinition::MAX_*). A
 * link and a saved exploration keep all of it, also while there is no fast data: the server then
 * says what is needed, nothing goes lost.
 */
const MOST_LIMITS = {
  dimensions: 5,
  metrics: 20,
  filters: 20,
  hidden: true
};
/** What the setup offers: more only while the website's fast data can be asked. */
function setupLimits(fast) {
  if (!fast || !fast.active) {
    return LIVE_LIMITS;
  }
  return {
    dimensions: fast.maxDimensions,
    metrics: fast.maxMetrics,
    filters: fast.maxFilters,
    hidden: true
  };
}
/**
 * Whether only fast data can answer the setup, as the server decides it
 * (ExplorationDefinition::needsFastData).
 */
function needsFastData(state) {
  return state.dimensions.length > LIVE_LIMITS.dimensions || state.metrics.length > LIVE_LIMITS.metrics || state.filters.length > LIVE_LIMITS.filters || state.filters.some(filter => !NUMBER_OPERATORS.includes(filter.operator) && !LABEL_COLUMNS.includes(filter.target));
}
/**
 * The setup without what only fast data answers, null where it needs none: its first dimensions
 * and metrics (LIVE_LIMITS), and its first conditions on what the table then shows. Sorted by a
 * metric that goes, it begins with the most of the first one.
 */
function liveSetup(state) {
  if (!needsFastData(state)) {
    return null;
  }
  const dimensions = state.dimensions.slice(0, LIVE_LIMITS.dimensions);
  const metrics = state.metrics.slice(0, LIVE_LIMITS.metrics);
  const isShown = filter => {
    const column = LABEL_COLUMNS.indexOf(filter.target);
    return column < 0 ? metrics.includes(filter.target) : column < dimensions.length;
  };
  const shown = state.filters.filter(isShown);
  const filters = shown.slice(0, LIVE_LIMITS.filters);
  const conditionsOn = new Map();
  state.filters.filter(filter => !isShown(filter)).forEach(filter => {
    const id = filterDimension(filter.target, state.dimensions);
    conditionsOn.set(id, (conditionsOn.get(id) || 0) + 1);
  });
  const sortGoes = state.metrics.includes(state.sort) && !metrics.includes(state.sort);
  return {
    change: Object.assign({
      dimensions,
      metrics,
      filters
    }, sortGoes ? {
      sort: metrics[0],
      sortOrder: 'desc'
    } : {}),
    left: {
      dimensions: state.dimensions.slice(dimensions.length),
      metrics: state.metrics.slice(metrics.length),
      conditionsOn: Array.from(conditionsOn),
      conditions: state.filters.length - filters.length,
      last: shown.length - filters.length
    }
  };
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/state.ts




// the filter rules live in filterGroups.ts; the page imports them here

/** the start: two dimensions together, which Matomo's own reports do not show */
const DEFAULT_DIMENSIONS = ['channelType', 'deviceType'];
const DEFAULT_METRICS = ['nb_visits', 'bounce_rate', 'nb_conversions'];
const LIMIT_OPTIONS = [10, 25, 50, 100, 250, 500, 1000];
/**
 * The row limits one can choose: the fixed ones up to the instance's maximum (the setting maxRows,
 * any whole number from 10 to 1,000), that maximum itself and the given extra ones (the default,
 * the limit set now).
 */
function limitOptions(maxRows, ...extra) {
  const options = LIMIT_OPTIONS.filter(option => option <= maxRows);
  [maxRows, ...extra].forEach(limit => {
    if (limit > 0 && limit <= maxRows && !options.includes(limit)) {
      options.push(limit);
    }
  });
  return options.sort((a, b) => a - b);
}
const VIEWS = ['table', 'chart', 'both'];
const CHART_TYPES = ['bar', 'trend', 'donut'];
function knownIds(value, known, max) {
  const ids = [];
  String(value || '').split(',').forEach(id => {
    if (known.includes(id) && !ids.includes(id) && ids.length < max) {
      ids.push(id);
    }
  });
  return ids;
}
/** the all-goals metrics an older link narrowed to one goal with fwdeGoal */
const ALL_GOALS_METRICS = ['nb_conversions', 'conversion_rate', 'revenue'];
/**
 * The hash of a link from before the per-goal metrics with a goal chosen (fwdeGoal=N): the
 * all-goals metrics become goal N's own metrics wherever the hash names metrics (list, sorting,
 * chart, row filter targets), the same numbers. Unchanged when the website no longer has goal N:
 * then the metrics stay "all goals".
 */
function withGoalMetrics(hash, metricIds) {
  const goal = Number(hash.fwdeGoal);
  if (!Number.isInteger(goal) || goal <= 0 || !metricIds.includes(`goal_${goal}_nb_conversions`)) {
    return hash;
  }
  const map = id => ALL_GOALS_METRICS.includes(id) ? `goal_${goal}_${id}` : id;
  const mapped = Object.assign({}, hash);
  ['fwdeMetrics', 'fwdeSort', 'fwdeChart'].forEach(key => {
    if (hash[key]) {
      mapped[key] = String(hash[key]).split(',').map(map).join(',');
    }
  });
  if (hash.fwdeFilters) {
    // groups by "|", an optional "all:"/"any:" prefix, conditions by ";": "target~operator~value"
    mapped.fwdeFilters = String(hash.fwdeFilters).split('|').map(group => {
      const prefix = (group.match(/^(all|any):/) || [''])[0];
      return prefix + group.substring(prefix.length).split(';').map(condition => {
        const cut = condition.indexOf('~');
        return cut < 0 ? condition : map(condition.substring(0, cut)) + condition.substring(cut);
      }).join(';');
    }).join('|');
  }
  return mapped;
}
/** The count that fits a dimension's actions, e.g. pageviews for page URLs. */
const KIND_METRICS = {
  pageview: 'nb_pageviews',
  event: 'nb_events',
  download: 'nb_downloads',
  outlink: 'nb_outlinks',
  search: 'nb_searches'
};
/**
 * Metrics an exploration starts with when the link names none (e.g. "Open in exploration" of a
 * standard report): the count of the dimension's first action kind and visits; otherwise the
 * general defaults. Metrics the catalog does not have are left out.
 */
function defaultMetricsFor(dimensionId, catalog) {
  const dimension = catalog.dimensions.find(d => d.id === dimensionId);
  const kindMetric = dimension !== null && dimension !== void 0 && dimension.kinds.length ? KIND_METRICS[dimension.kinds[0]] : undefined;
  const ids = kindMetric ? [kindMetric, 'nb_visits'] : DEFAULT_METRICS;
  const metricIds = catalog.metrics.map(m => m.id);
  return ids.filter(id => metricIds.includes(id));
}
/**
 * Every key toHashParams writes: the page reloads when one of them changes (a key missing here
 * would change the link and nothing else).
 */
const STATE_HASH_KEYS = ['fwdeDims', 'fwdeMetrics', 'fwdeGoal', 'fwdeSort', 'fwdeOrder', 'fwdeLimit', 'fwdeFilters', 'fwdeView', 'fwdeChart', 'fwdeChartType', 'fwdeMatch', 'fwdePivot', 'fwdePivotLimit', 'fwdeFull'];
/**
 * The order after the dimensions changed from `before` to `after`: an order by a dimension goes
 * with it to the column where it is now. When the dimension left, one that took its place keeps
 * the order of that column; else the table is sorted by its first metric, the largest first.
 */
function sortFollowsDimensions(state, before, after) {
  const {
    sort,
    sortOrder,
    metrics
  } = state;
  const column = LABEL_COLUMNS.indexOf(sort);
  if (column < 0) {
    return {
      sort,
      sortOrder
    };
  }
  const now = after.indexOf(before[column]);
  if (now >= 0) {
    return {
      sort: LABEL_COLUMNS[now],
      sortOrder
    };
  }
  return after[column] && !before.includes(after[column]) ? {
    sort,
    sortOrder
  } : {
    sort: metrics[0],
    sortOrder: 'desc'
  };
}
/**
 * The exploration state from the hash parameters; invalid parts fall back to valid values. What
 * only fast data answers stays (MOST_LIMITS): the setup offers less without it, but takes nothing
 * away.
 */
function parseState(rawHash, catalog, limits) {
  const dimensionIds = catalog.dimensions.map(d => d.id);
  const metricIds = catalog.metrics.map(m => m.id);
  const hash = withGoalMetrics(rawHash, metricIds);
  let dimensions = knownIds(hash.fwdeDims, dimensionIds, MOST_LIMITS.dimensions);
  if (!dimensions.length) {
    // the pair is what the bare page starts with; a link that sets something else but no dimension
    // opens with the first one, as it always did
    const bare = !STATE_HASH_KEYS.some(key => rawHash[key]);
    dimensions = knownIds((bare ? DEFAULT_DIMENSIONS : DEFAULT_DIMENSIONS.slice(0, 1)).join(','), dimensionIds, MOST_LIMITS.dimensions);
    if (!dimensions.length && dimensionIds.length) {
      dimensions = [dimensionIds[0]];
    }
  }
  let metrics = knownIds(hash.fwdeMetrics, metricIds, MOST_LIMITS.metrics);
  if (!metrics.length) {
    metrics = defaultMetricsFor(dimensions[0] || '', catalog);
  }
  const view = String(hash.fwdeView);
  const limit = Number(hash.fwdeLimit);
  const sortColumns = [...metrics, ...labelColumns(dimensions.length)];
  const sort = String(hash.fwdeSort || '');
  return Object.assign(Object.assign(Object.assign({
    dimensions,
    metrics,
    sort: sortColumns.includes(sort) ? sort : metrics[0],
    sortOrder: hash.fwdeOrder === 'asc' ? 'asc' : 'desc',
    limit: limitOptions(limits.maxRows, limits.defaultRows).includes(limit) ? limit : limits.defaultRows
  }, parseFilterParam(hash.fwdeFilters, hash.fwdeMatch, dimensions, metrics, dimensionIds)), {}, {
    view: VIEWS.includes(view) ? view : null,
    chartMetric: metrics.includes(String(hash.fwdeChart)) ? String(hash.fwdeChart) : null,
    chartType: CHART_TYPES.includes(hash.fwdeChartType) ? hash.fwdeChartType : null
  }, parsePivot(hash.fwdePivot, hash.fwdePivotLimit, dimensions, metrics.length, catalog)), {}, {
    fullValues: hash.fwdeFull === '1'
  });
}
/**
 * All parameters, empty ones too: the hash is merged, so an omitted parameter would keep its old
 * value.
 */
function toHashParams(state) {
  return {
    fwdeDims: state.dimensions.join(','),
    fwdeMetrics: state.metrics.join(','),
    // the older goal choice: always cleared, the goal's own metrics replace it
    fwdeGoal: '',
    fwdeSort: state.sort,
    fwdeOrder: state.sortOrder,
    fwdeLimit: String(state.limit),
    fwdeFilters: filterParam(state.filters, state.groupMatch),
    fwdeView: state.view || '',
    fwdeChart: state.chartMetric || '',
    fwdeChartType: state.chartType || '',
    fwdeMatch: matchParam(state.filters, state.match),
    fwdePivot: state.pivot || '',
    fwdePivotLimit: state.pivot ? String(state.pivotLimit) : '',
    fwdeFull: state.fullValues ? '1' : ''
  };
}
/**
 * The definition for FeinwerkDataExploration.getExploration. While Matomo compares segments or
 * periods the pivot stays in the state but is not sent (pivot and comparison are exclusive, the
 * comparison wins).
 */
function toDefinition(state, comparing = false) {
  const definition = {
    dimensions: state.dimensions,
    metrics: state.metrics,
    sort: state.sort,
    sortOrder: state.sortOrder,
    limit: state.limit
  };
  const filterGroups = filterGroupsDefinition(state);
  if (filterGroups) {
    definition.filterGroups = filterGroups;
  }
  if (state.pivot && !comparing) {
    definition.pivot = {
      dimension: state.pivot,
      limit: state.pivotLimit
    };
  }
  return definition;
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/RowLimit.vue?vue&type=script&lang=ts



/* harmony default export */ var RowLimitvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    /** the rows the exploration asks for */
    limit: {
      type: Number,
      required: true
    },
    /** the instance's largest row limit (setting) */
    maxRows: {
      type: Number,
      required: true
    },
    /** it follows the number of rows in one sentence: "15 rows, show 100" */
    afterCount: {
      type: Boolean,
      default: false
    }
  },
  emits: ['limit'],
  computed: {
    options() {
      return limitOptions(this.maxRows, this.limit);
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    onChange(event) {
      this.$emit('limit', Number(event.target.value));
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/RowLimit.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/RowLimit.vue



RowLimitvue_type_script_lang_ts.render = RowLimitvue_type_template_id_8aa79c58_render

/* harmony default export */ var RowLimit = (RowLimitvue_type_script_lang_ts);
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/format.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/**
 * An hour as a time of day: Matomo's hour labels are bare numbers in some languages ("14" in
 * English with a 24-hour clock), which do not read as a time; those become "14:00". Labels such
 * as "2 PM" or "14 Uhr" stay.
 */
function formatHour(label) {
  return /^\d{1,2}$/.test(label) ? `${label.padStart(2, '0')}:00` : label;
}
/** a date (YYYY-MM-DD) in the user's language; as given where the browser cannot write it */
function dateText(value, language, options) {
  try {
    return new Intl.DateTimeFormat(language || 'en', options).format(new Date(`${value}T00:00:00Z`));
  } catch (e) {
    return value;
  }
}
/**
 * A day (YYYY-MM-DD) in words with its month and year, in the user's language ("Dec 10, 2026",
 * "10. Dez. 2026"), as the server's texts write it (Engine/DayText.php); anything else stays.
 */
function formatDate(value, language) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  return dateText(value, language, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  });
}
/**
 * A text in the quotation marks of the language (Matomo's language code): German „…“, French
 * « … » with no-break spaces inside, Spanish and Italian «…», every other language "…".
 */
function quoteText(text, language) {
  const lang = (language || '').slice(0, 2).toLowerCase();
  if (lang === 'de') {
    return `„${text}“`;
  }
  if (lang === 'fr') {
    return `«\u00a0${text}\u00a0»`;
  }
  if (lang === 'es' || lang === 'it') {
    return `«${text}»`;
  }
  return `"${text}"`;
}
/**
 * The day (YYYY-MM-DD) in the user's time zone of a time the API gives in UTC
 * ("YYYY-MM-DD HH:MM:SS", e.g. a saved exploration's last change); anything else stays.
 *
 * @param offsetMinutes the time zone as Date.getTimezoneOffset() gives it (default: the browser's)
 */
function localDay(utc, offsetMinutes) {
  const match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})$/.exec(utc);
  if (!match) {
    return utc;
  }
  const [year, month, day, hour, minute, second] = match.slice(1).map(Number);
  const instant = Date.UTC(year, month - 1, day, hour, minute, second);
  const offset = offsetMinutes !== null && offsetMinutes !== void 0 ? offsetMinutes : new Date(instant).getTimezoneOffset();
  return new Date(instant - offset * 60000).toISOString().slice(0, 10);
}
/**
 * A day (YYYY-MM-DD) as Matomo's graphs write it, in the user's language: on the axis short
 * ("Tue, Sep 15"), in the tooltip in full ("Tuesday, September 15, 2026"); anything else stays.
 */
function formatDay(value, language, full = false) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  const options = full ? {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC'
  } : {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  };
  return dateText(value, language, options);
}
/**
 * The first day of a week or month of a trend with its year ("Jan 5, 2026", "Jan 2026"), in the
 * user's language; for a day as formatDay writes it.
 */
function formatTrendPoint(value, unit, language) {
  if (unit === 'day' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return formatDay(value, language);
  }
  return dateText(value, language, unit === 'month' ? {
    year: 'numeric',
    month: 'short',
    timeZone: 'UTC'
  } : {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  });
}
/**
 * A trend's week or month in full, for the tooltip: a whole month by its name ("January 2026"),
 * anything else as its first and last day (null where it is one day: formatDay).
 */
function trendPointSpan(first, last, unit, language) {
  if (unit === 'day' || first === last) {
    return null;
  }
  const [year, month] = first.split('-').map(Number);
  const monthEnd = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
  if (unit === 'month' && first.endsWith('-01') && last === monthEnd) {
    return dateText(first, language, {
      year: 'numeric',
      month: 'long',
      timeZone: 'UTC'
    });
  }
  return [formatTrendPoint(first, 'week', language), formatTrendPoint(last, 'week', language)];
}
/** By the metric's unit: rates in percent, money in the website's currency, seconds as time. */
function formatMetric(metricId, value, f) {
  if (isRate(metricId)) {
    return f.percent(Math.round(value * 10000) / 100);
  }
  if (isMoney(metricId)) {
    return f.currency(value);
  }
  if (isSeconds(metricId)) {
    return f.duration(value);
  }
  return f.number(value);
}
/** M:SS below one hour, H:MM:SS from one hour. */
function formatDuration(seconds) {
  const total = Math.max(0, Math.round(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total % 3600 / 60);
  const secs = String(total % 60).padStart(2, '0');
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${secs}` : `${minutes}:${secs}`;
}
/** The text of the table footer: "1 row", otherwise "%s rows". */
function rowCountKey(count) {
  return count === 1 ? 'FeinwerkDataExploration_RowCountOne' : 'FeinwerkDataExploration_RowCount';
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/rawCoverage.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

const rawCoverage_KEY = 'FeinwerkDataExploration_';
/**
 * The periods to check: the own one first, then each distinct compared period. Segment
 * comparisons share the own period's answer, as deletions and imports hit every visit of a day.
 */
function coverageRequests(own, columns) {
  const requests = [{
    key: 'own',
    period: own.period,
    date: own.date,
    columns: []
  }];
  columns.forEach((column, i) => {
    const n = i + 1;
    const samePeriod = column.kind === 'own' || column.kind === 'segment' || column.period === own.period && column.date === own.date;
    if (samePeriod) {
      requests[0].columns.push(n);
      return;
    }
    const key = `${column.period}|${column.date}`;
    const existing = requests.find(request => request.key === key);
    if (existing) {
      existing.columns.push(n);
    } else {
      requests.push({
        key,
        period: column.period,
        date: column.date,
        columns: [n]
      });
    }
  });
  return requests;
}
/** days and runs of days; "; " between them, as a date in English holds a comma itself */
function dayList(ranges, language, translate) {
  return ranges.map(([from, to]) => from === to ? formatDate(from, language) : translate(`${rawCoverage_KEY}RawCoverageRange`, formatDate(from, language), formatDate(to, language))).join('; ');
}
/** The warning's line for one period, '' when it is complete. */
function coverageLine(entry, language, translate) {
  const {
    result
  } = entry;
  if (result.complete) {
    return '';
  }
  const label = translate(`${rawCoverage_KEY}${entry.own ? 'RawCoverageThisPeriod' : 'RawCoverageComparedPeriod'}`, entry.title);
  if (result.noRawData) {
    return translate(`${rawCoverage_KEY}RawCoverageNone`, label);
  }
  const incomplete = result.incompleteDays.map(day => translate(`${rawCoverage_KEY}RawCoverageIncomplete`, formatDate(day, language))).join('; ');
  if (result.missingDays === 0) {
    return `${label}: ${incomplete}`;
  }
  const missing = translate(`${rawCoverage_KEY}RawCoverageMissing`, label, String(result.missingDays), String(result.checkedDays), dayList(result.missingRanges, language, translate));
  return incomplete === '' ? missing : `${missing}; ${incomplete}`;
}
function rawCoverage_addDays(day, days) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
function daysOf(first, last) {
  return Math.round((Date.parse(`${last}T00:00:00Z`) - Date.parse(`${first}T00:00:00Z`)) / 86400000) + 1;
}
/**
 * The sentence for the own period when nothing is compared: the affected days of all the
 * period's days (today and later ones count, as under a saved exploration's table).
 */
function coverageSentence(result, language, translate) {
  const parts = result.missingRanges.length ? [dayList(result.missingRanges, language, translate)] : [];
  result.incompleteDays.forEach(day => {
    parts.push(translate(`${rawCoverage_KEY}RawCoverageIncomplete`, formatDate(day, language)));
  });
  const affected = result.missingDays + result.incompleteDays.length;
  const days = daysOf(result.first, result.last);
  // "1 of the period's 1 days" reads oddly: when every day lacks raw data, the days are named only
  if (affected >= days) {
    return translate(`${rawCoverage_KEY}RawCoverageReportNoteAll`, parts.join('; '));
  }
  return translate(`${rawCoverage_KEY}RawCoverageReportNote`, String(affected), String(days), parts.join('; '));
}
/**
 * The warning's texts and the hint on the website's first day with data (the same day for every
 * period, named once). Without compared periods the own period gets one sentence (intro, no
 * lines); while comparing an intro and one line per period that is not complete.
 */
function coverageLines(entries, language, translate) {
  var _entries$find;
  const lines = entries.map(entry => coverageLine(entry, language, translate)).filter(line => line !== '');
  const from = ((_entries$find = entries.find(entry => entry.result.dataFrom)) === null || _entries$find === void 0 ? void 0 : _entries$find.result.dataFrom) || null;
  const beforeData = from ? translate(`${rawCoverage_KEY}RawCoverageBeforeData`, formatDate(from, language)) : null;
  if (entries.length === 1 && entries[0].own && lines.length === 1) {
    const intro = entries[0].result.noRawData ? translate(`${rawCoverage_KEY}RawCoverageNoneNote`) : coverageSentence(entries[0].result, language, translate);
    return {
      intro,
      lines: [],
      beforeData
    };
  }
  let intro = '';
  if (lines.length === 1) {
    intro = translate(`${rawCoverage_KEY}RawCoverageIntroOne`);
  } else if (lines.length > 1) {
    intro = translate(`${rawCoverage_KEY}RawCoverageIntroMany`);
  }
  return {
    intro,
    lines,
    beforeData
  };
}
/**
 * The days to cut from the start of every period so all are complete and equally long: the
 * largest gap at a period's start. null when a period is not complete for any other reason, when
 * nothing is missing, or when a period would keep no checked day (today and later days are not
 * checked, so a cut must leave one of the days before them).
 */
function cutDays(results) {
  if (!results.some(result => !result.complete)) {
    return null;
  }
  if (results.some(result => result.leadingGapDays === null)) {
    return null;
  }
  const n = Math.max(...results.map(result => result.leadingGapDays));
  if (n <= 0 || results.some(result => result.checkedDays <= n)) {
    return null;
  }
  return n;
}
/**
 * The label of the button that cuts n days, and as its title the new periods: without compared
 * periods the new first day ("Show from 5 November"), with them the days left out of each period,
 * so the cost shows before the click (a complete period loses those days too).
 * results: the own period first, then each distinct compared period.
 */
function cutButton(results, n, language, translate) {
  if (results.length <= 1) {
    return {
      label: translate(`${rawCoverage_KEY}RawCoverageShowFrom`, formatDate(rawCoverage_addDays(results[0].first, n), language)),
      title: ''
    };
  }
  return {
    label: n === 1 ? translate(`${rawCoverage_KEY}RawCoverageCutOne`) : translate(`${rawCoverage_KEY}RawCoverageCutMany`, String(n)),
    title: results.map(result => translate(`${rawCoverage_KEY}RawCoverageRange`, formatDate(rawCoverage_addDays(result.first, n), language), formatDate(result.last, language))).join('; ')
  };
}
/** The period from n days later to its last day, as Matomo's date of a range. */
function shiftStart(first, last, n) {
  return `${rawCoverage_addDays(first, n)},${last}`;
}
/**
 * Loads the raw data check for each period once and keeps the answers while the page lives, so
 * a change of dimensions or metrics asks nothing again. A failed check leaves its period out: the
 * page then shows no warning for it.
 */
function createCoverageLoader(load, onChange) {
  const known = {};
  const pending = {};
  let current = [];
  const periodKey = request => `${request.period}|${request.date}`;
  const publish = () => {
    const results = {};
    current.forEach(request => {
      const found = known[periodKey(request)];
      if (found) {
        results[request.key] = found;
      }
    });
    onChange(results);
  };
  return {
    update(requests) {
      current = requests;
      const wanted = requests.map(periodKey);
      Object.keys(pending).forEach(key => {
        if (!wanted.includes(key)) {
          pending[key].abort();
          delete pending[key];
        }
      });
      requests.forEach(request => {
        const key = periodKey(request);
        if (known[key] || pending[key]) {
          return;
        }
        const abortController = new AbortController();
        pending[key] = abortController;
        load(request.period, request.date, abortController).then(answer => {
          if (!abortController.signal.aborted) {
            known[key] = answer;
            publish();
          }
        }).catch(() => undefined).finally(() => {
          if (pending[key] === abortController) {
            delete pending[key];
          }
        });
      });
      publish();
    },
    stop() {
      Object.keys(pending).forEach(key => {
        pending[key].abort();
        delete pending[key];
      });
    }
  };
}
function asList(value) {
  if (Array.isArray(value)) {
    return value.map(String);
  }
  return value === undefined || value === null || value === '' ? [] : [String(value)];
}
/**
 * Matomo's URL parameters with the own period and every compared period moved n days later, as
 * ranges up to their last day; a compared period without an answer stays as it is.
 */
function cutHash(hash, own, compared, n) {
  const next = Object.assign(Object.assign({}, hash), {}, {
    period: 'range',
    date: shiftStart(own.first, own.last, n)
  });
  const periods = asList(hash.comparePeriods);
  const dates = asList(hash.compareDates);
  if (periods.length) {
    const moved = periods.map((period, i) => {
      const answer = compared[`${period}|${dates[i]}`];
      return answer ? {
        period: 'range',
        date: shiftStart(answer.first, answer.last, n)
      } : {
        period,
        date: dates[i]
      };
    });
    next.comparePeriods = moved.map(entry => entry.period);
    next.compareDates = moved.map(entry => entry.date);
  }
  return next;
}
/**
 * The warning line of each affected period on its table columns, by column index (0 = the own
 * column), for the mark in the column header.
 */
function columnWarnings(requests, lineByKey) {
  const marks = {};
  requests.forEach(request => {
    const line = lineByKey[request.key];
    if (line) {
      request.columns.forEach(n => {
        marks[n - 1] = line;
      });
    }
  });
  return marks;
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/shorterPeriod.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */


const PARTS = [...[60, 36, 24, 12, 6, 3].map(count => ({
  unit: 'months',
  count
})), ...[31, 7, 1].map(count => ({
  unit: 'days',
  count
}))];
/** half a year of 365 days has up to 184 days */
const ABOUT_HALF = 0.51;
function dayNumber(ymd) {
  return Date.parse(`${ymd}T00:00:00Z`) / 86400000;
}
/** The same day some months later or earlier (the last one of a month that does not have it). */
function monthsOn(ymd, months) {
  const [year, month, day] = ymd.split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + months, Math.min(day, daysInMonth))).toISOString().slice(0, 10);
}
function monthNumber(ymd) {
  return Number(ymd.slice(0, 4)) * 12 + Number(ymd.slice(5, 7));
}
/** The first day of the part that ends on the given day. */
function firstDayOf(part, last) {
  if (part.unit === 'days') {
    return addDays(last, 1 - part.count);
  }
  return monthsOn(addDays(last, 1), -part.count);
}
/** A period's last day with data: its own last one, or today. */
function lastDayUpTo(period, date, today) {
  const last = periodLastDay(period, date, today);
  return last !== null && last > today ? today : last;
}
/**
 * The largest part that is about half of the period at most, null when the period has no shorter
 * one or cannot be read.
 *
 * @param firstData the website's first day with data ('' = not known): days before it cost nothing
 */
function shorterPart(period, date, today, firstData = '') {
  const start = periodStart(period, date, today);
  const last = start === null ? null : lastDayUpTo(period, date, today);
  if (start === null || last === null) {
    return null;
  }
  const first = start < firstData ? firstData : start;
  const days = dayNumber(last) - dayNumber(first) + 1;
  return PARTS.find(part => dayNumber(last) - dayNumber(firstDayOf(part, last)) + 1 <= days * ABOUT_HALF) || null;
}
function ownCut(period, date, part, today) {
  const start = periodStart(period, date, today);
  const last = start === null ? null : lastDayUpTo(period, date, today);
  if (start === null || last === null || firstDayOf(part, last) <= start) {
    return null;
  }
  return {
    start,
    first: firstDayOf(part, last),
    last
  };
}
/**
 * The part of a compared period at the same place: the same days of its months where both periods
 * begin on the same day of a month, else as far from its start as the own part is from the own one.
 */
function besideCut(period, date, cut, today) {
  const start = periodStart(period, date, today);
  const end = start === null ? null : lastDayUpTo(period, date, today);
  if (start === null || end === null) {
    return {
      period,
      date
    };
  }
  const beside = day => start.slice(8) === cut.start.slice(8) ? monthsOn(day, monthNumber(start) - monthNumber(cut.start)) : addDays(start, dayNumber(day) - dayNumber(cut.start));
  const first = beside(cut.first);
  const last = beside(cut.last);
  // a period that is over before that place, or has not come that far yet, stays whole
  return first > end ? {
    period,
    date
  } : {
    period: 'range',
    date: `${first},${last > end ? end : last}`
  };
}
/**
 * Matomo's URL parameters with the last part of the own period, and the part at the same place of
 * every compared one: the last months of a running year stand beside the same months of the year
 * before.
 */
function shorterHash(hash, part, today) {
  const cut = ownCut(String(hash.period || ''), String(hash.date || ''), part, today);
  if (!cut) {
    return Object.assign({}, hash);
  }
  const next = Object.assign(Object.assign({}, hash), {}, {
    period: 'range',
    date: `${cut.first},${cut.last}`
  });
  const dates = asList(hash.compareDates);
  const compared = asList(hash.comparePeriods).map((period, i) => besideCut(period, dates[i] || '', cut, today));
  if (compared.length) {
    next.comparePeriods = compared.map(entry => entry.period);
    next.compareDates = compared.map(entry => entry.date);
  }
  return next;
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/DimensionPicker.vue?vue&type=template&id=682b9f66

const DimensionPickervue_type_template_id_682b9f66_hoisted_1 = {
  class: "fwde-dimlist__items"
};
const DimensionPickervue_type_template_id_682b9f66_hoisted_2 = {
  key: 0,
  class: "fwde-dimlist__fast"
};
const DimensionPickervue_type_template_id_682b9f66_hoisted_3 = {
  class: "fwde-dimlist__row"
};
const DimensionPickervue_type_template_id_682b9f66_hoisted_4 = ["aria-expanded", "title", "onClick"];
const DimensionPickervue_type_template_id_682b9f66_hoisted_5 = ["disabled", "aria-label", "title", "onClick"];
const DimensionPickervue_type_template_id_682b9f66_hoisted_6 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-chevron-up",
  "aria-hidden": "true"
}, null, -1);
const DimensionPickervue_type_template_id_682b9f66_hoisted_7 = [DimensionPickervue_type_template_id_682b9f66_hoisted_6];
const DimensionPickervue_type_template_id_682b9f66_hoisted_8 = ["disabled", "aria-label", "title", "onClick"];
const DimensionPickervue_type_template_id_682b9f66_hoisted_9 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-chevron-down",
  "aria-hidden": "true"
}, null, -1);
const DimensionPickervue_type_template_id_682b9f66_hoisted_10 = [DimensionPickervue_type_template_id_682b9f66_hoisted_9];
const DimensionPickervue_type_template_id_682b9f66_hoisted_11 = ["aria-label", "title", "onClick"];
const DimensionPickervue_type_template_id_682b9f66_hoisted_12 = {
  key: 1,
  class: "fwde-picker__panel"
};
const DimensionPickervue_type_template_id_682b9f66_hoisted_13 = {
  class: "fwde-dimlist__replace"
};
const DimensionPickervue_type_template_id_682b9f66_hoisted_14 = ["aria-expanded"];
const DimensionPickervue_type_template_id_682b9f66_hoisted_15 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-add",
  "aria-hidden": "true"
}, null, -1);
const DimensionPickervue_type_template_id_682b9f66_hoisted_16 = {
  key: 1,
  class: "fwde-picker__panel"
};
const DimensionPickervue_type_template_id_682b9f66_hoisted_17 = {
  class: "fwde-chosen__limit",
  role: "status"
};
const DimensionPickervue_type_template_id_682b9f66_hoisted_18 = {
  class: "fwde-visually-hidden fwde-dimlist__status",
  role: "status"
};
function DimensionPickervue_type_template_id_682b9f66_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_SearchableList = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SearchableList");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    class: "fwde-picker fwde-dimlist",
    onKeydown: _cache[3] || (_cache[3] = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withKeys"])((...args) => _ctx.closeOpen && _ctx.closeOpen(...args), ["esc"]))
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("ol", DimensionPickervue_type_template_id_682b9f66_hoisted_1, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.dimensions, (id, index) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
      key: id,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(['fwde-dimlist__item', {
        'fwde-dimlist__item--fast': index === _ctx.fastFrom
      }])
    }, [index === _ctx.fastFrom ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", DimensionPickervue_type_template_id_682b9f66_hoisted_2, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_OnlyWithFastData')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", DimensionPickervue_type_template_id_682b9f66_hoisted_3, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwde-dimlist__name",
      "aria-expanded": _ctx.openSlot === index ? 'true' : 'false',
      title: _ctx.openSlot === index ? undefined : _ctx.titleText(_ctx.translate('FeinwerkDataExploration_DimensionReplace', _ctx.nameWithNote(id, index))),
      onClick: $event => _ctx.toggle(index, $event)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.nameOf(id)), 9, DimensionPickervue_type_template_id_682b9f66_hoisted_4), _ctx.dimensions.length > 1 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 0
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwde-dimlist__button fwde-dimlist__up",
      disabled: index === 0,
      "aria-label": _ctx.translate('FeinwerkDataExploration_DimensionUp', _ctx.nameOf(id)),
      title: _ctx.titleText(_ctx.translate('FeinwerkDataExploration_DimensionUp', _ctx.nameOf(id))),
      onClick: $event => _ctx.move(index, -1)
    }, DimensionPickervue_type_template_id_682b9f66_hoisted_7, 8, DimensionPickervue_type_template_id_682b9f66_hoisted_5), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwde-dimlist__button fwde-dimlist__down",
      disabled: index === _ctx.dimensions.length - 1,
      "aria-label": _ctx.translate('FeinwerkDataExploration_DimensionDown', _ctx.nameOf(id)),
      title: _ctx.titleText(_ctx.translate('FeinwerkDataExploration_DimensionDown', _ctx.nameOf(id))),
      onClick: $event => _ctx.move(index, 1)
    }, DimensionPickervue_type_template_id_682b9f66_hoisted_10, 8, DimensionPickervue_type_template_id_682b9f66_hoisted_8), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwde-dimlist__button fwde-dimlist__remove",
      "aria-label": _ctx.translate('FeinwerkDataExploration_RemoveMetric', _ctx.nameOf(id)),
      title: _ctx.titleText(_ctx.translate('FeinwerkDataExploration_RemoveMetric', _ctx.nameOf(id))),
      onClick: $event => _ctx.remove(index)
    }, "×", 8, DimensionPickervue_type_template_id_682b9f66_hoisted_11)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), _ctx.openSlot === index ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", DimensionPickervue_type_template_id_682b9f66_hoisted_12, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", DimensionPickervue_type_template_id_682b9f66_hoisted_13, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_DimensionReplace', _ctx.nameOf(id))), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_SearchableList, {
      items: _ctx.items(index),
      selected: [id],
      "search-label": _ctx.translate('FeinwerkDataExploration_SearchDimensions'),
      onToggle: $event => _ctx.choose(index, $event),
      onClose: $event => _ctx.close(index)
    }, null, 8, ["items", "selected", "search-label", "onToggle", "onClose"])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 2);
  }), 128))]), !_ctx.atLimit ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 0,
    type: "button",
    class: "fwde-button fwde-dimlist__add",
    "aria-expanded": _ctx.isAdding ? 'true' : 'false',
    onClick: _cache[0] || (_cache[0] = $event => _ctx.toggle(_ctx.dimensions.length))
  }, [DimensionPickervue_type_template_id_682b9f66_hoisted_15, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_AddDimension')), 1)], 8, DimensionPickervue_type_template_id_682b9f66_hoisted_14)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.isAdding ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", DimensionPickervue_type_template_id_682b9f66_hoisted_16, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_SearchableList, {
    items: _ctx.items(_ctx.dimensions.length),
    selected: [],
    "search-label": _ctx.translate('FeinwerkDataExploration_SearchDimensions'),
    onToggle: _cache[1] || (_cache[1] = $event => _ctx.choose(_ctx.dimensions.length, $event)),
    onClose: _cache[2] || (_cache[2] = $event => _ctx.close(_ctx.dimensions.length))
  }, null, 8, ["items", "search-label"])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", DimensionPickervue_type_template_id_682b9f66_hoisted_17, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.limitNote), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", DimensionPickervue_type_template_id_682b9f66_hoisted_18, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.moved), 1)], 32);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/DimensionPicker.vue?vue&type=template&id=682b9f66

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/SearchableList.vue?vue&type=template&id=3a7924b7

const SearchableListvue_type_template_id_3a7924b7_hoisted_1 = {
  class: "fwde-list__groups"
};
const SearchableListvue_type_template_id_3a7924b7_hoisted_2 = ["role", "aria-labelledby"];
const SearchableListvue_type_template_id_3a7924b7_hoisted_3 = ["id"];
const SearchableListvue_type_template_id_3a7924b7_hoisted_4 = ["title"];
const SearchableListvue_type_template_id_3a7924b7_hoisted_5 = ["type", "name", "checked", "disabled", "data-key", "aria-describedby", "onChange"];
const SearchableListvue_type_template_id_3a7924b7_hoisted_6 = {
  class: "fwde-list__label"
};
const SearchableListvue_type_template_id_3a7924b7_hoisted_7 = {
  key: 0,
  class: "fwde-list__reason"
};
const SearchableListvue_type_template_id_3a7924b7_hoisted_8 = {
  key: 1,
  class: "fwde-list__reason fwde-list__note"
};
const SearchableListvue_type_template_id_3a7924b7_hoisted_9 = {
  key: 0,
  class: "fwde-list__empty"
};
function SearchableListvue_type_template_id_3a7924b7_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_SearchInput = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SearchInput");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    class: "fwde-list",
    onKeydown: _cache[1] || (_cache[1] = (...args) => _ctx.onKeydown && _ctx.onKeydown(...args))
  }, [_ctx.searchable ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_SearchInput, {
    key: 0,
    modelValue: _ctx.query,
    "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => _ctx.query = $event),
    placeholder: _ctx.searchLabel,
    "show-clear": true
  }, null, 8, ["modelValue", "placeholder"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", SearchableListvue_type_template_id_3a7924b7_hoisted_1, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.groups, (group, i) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
      key: group.name,
      class: "fwde-list__group",
      role: group.name ? 'group' : undefined,
      "aria-labelledby": group.name ? `${_ctx.inputName}-group-${i}` : undefined
    }, [group.name ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
      key: 0,
      id: `${_ctx.inputName}-group-${i}`,
      class: "fwde-list__group-name"
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(group.name), 9, SearchableListvue_type_template_id_3a7924b7_hoisted_3)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("ul", null, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(group.items, item => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
        key: item.key
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("label", {
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
          'fwde-list__item': true,
          'fwde-list__item--selected': _ctx.selected.includes(item.key),
          'fwde-list__item--disabled': _ctx.isDisabled(item)
        }),
        title: _ctx.itemTitle(item)
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("input", {
        type: _ctx.multiple ? 'checkbox' : 'radio',
        class: "fwde-list__input",
        name: _ctx.inputName,
        checked: _ctx.selected.includes(item.key),
        disabled: _ctx.isDisabled(item),
        "data-key": item.key,
        "aria-describedby": item.describedBy || undefined,
        onChange: $event => _ctx.$emit('toggle', item.key)
      }, null, 40, SearchableListvue_type_template_id_3a7924b7_hoisted_5), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", SearchableListvue_type_template_id_3a7924b7_hoisted_6, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(item.label), 1), item.reason && !item.quietReason ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", SearchableListvue_type_template_id_3a7924b7_hoisted_7, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(item.reason)), 1)) : item.note ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", SearchableListvue_type_template_id_3a7924b7_hoisted_8, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(item.note), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 10, SearchableListvue_type_template_id_3a7924b7_hoisted_4)]);
    }), 128))])], 8, SearchableListvue_type_template_id_3a7924b7_hoisted_2);
  }), 128)), !_ctx.groups.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", SearchableListvue_type_template_id_3a7924b7_hoisted_9, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_NoMatches')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])], 32);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SearchableList.vue?vue&type=template&id=3a7924b7

// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/tooltip.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/**
 * A text as an element's title: Matomo's tooltip puts the title into the page as HTML, where
 * "&param" of a URL is a sign and "<b>" is gone. Written so that the tooltip shows the text itself;
 * a text HTML leaves as it is stays, as screen readers read the title, too.
 */
function titleText(text) {
  if (!/[&<]/.test(text)) {
    return text;
  }
  // a template's content is inert: nothing in it runs or loads
  const template = document.createElement('template');
  template.innerHTML = text;
  return template.content.textContent === text ? text : text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
}
/**
 * Closes Matomo's tooltip (jQuery UI) of an element that is clicked: it would stay until pointer
 * or focus leave the element, and over what the click shows there. Said to jQuery's own handlers,
 * which hear no focusout made by a script, and only to the element, as the pointer does not leave
 * the widget around it.
 */
function closeTooltip(clicked) {
  const {
    jQuery
  } = window;
  if (jQuery) {
    ['mouseleave', 'focusout'].forEach(type => jQuery(clicked).triggerHandler(type));
  }
  // closing gives the element its title back, which would open the next one
  clicked.removeAttribute('title');
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/SearchableList.vue?vue&type=script&lang=ts



let instances = 0;
/* harmony default export */ var SearchableListvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    SearchInput: external_CoreHome_["SearchInput"]
  },
  props: {
    items: {
      type: Array,
      required: true
    },
    selected: {
      type: Array,
      required: true
    },
    multiple: {
      type: Boolean,
      default: false
    },
    /** a short list needs no search */
    searchable: {
      type: Boolean,
      default: true
    },
    /** a search also finds the items of a group by the group's name */
    searchGroups: {
      type: Boolean,
      default: true
    },
    searchLabel: {
      type: String,
      required: true
    }
  },
  emits: ['toggle', 'close'],
  data() {
    instances += 1;
    return {
      query: '',
      inputName: `fwde-list-${instances}`
    };
  },
  computed: {
    groups() {
      const needle = this.query.trim().toLowerCase();
      const groups = [];
      this.items.forEach(item => {
        const text = this.searchGroups ? `${item.label} ${item.group}` : item.label;
        if (needle && !text.toLowerCase().includes(needle)) {
          return;
        }
        let group = groups.find(g => g.name === item.group);
        if (!group) {
          group = {
            name: item.group,
            items: []
          };
          groups.push(group);
        }
        group.items.push(item);
      });
      return groups;
    }
  },
  methods: {
    itemTitle(item) {
      const more = item.reason ? Object(external_CoreHome_["translate"])(item.reason) : item.note || item.description;
      return titleText(more ? `${item.label}: ${more}` : item.label);
    },
    translate: external_CoreHome_["translate"],
    isDisabled(item) {
      return item.reason !== null && !this.selected.includes(item.key);
    },
    /**
     * Keyboard: the arrow keys move the focus over the items that can be
     * chosen (and from the first one back to the search), Enter chooses the focused item or, in
     * the search, the first match, Escape asks the picker to close. Native radios would select
     * on the arrow keys, so those are handled here.
     */
    onKeydown(event) {
      const root = this.$el;
      const inputs = Array.from(root.querySelectorAll('input.fwde-list__input:not(:disabled)'));
      const search = root.querySelector('input:not(.fwde-list__input)');
      const focused = document.activeElement;
      const index = focused ? inputs.indexOf(focused) : -1;
      if (event.key === 'Escape') {
        event.preventDefault();
        this.$emit('close');
      } else if (event.key === 'ArrowDown' && inputs.length) {
        event.preventDefault();
        this.focusInput(inputs[index < 0 ? 0 : Math.min(index + 1, inputs.length - 1)]);
      } else if (event.key === 'ArrowUp' && (index >= 0 || inputs.length)) {
        event.preventDefault();
        if (index <= 0) {
          if (search) {
            search.focus();
          }
        } else {
          this.focusInput(inputs[index - 1]);
        }
      } else if (event.key === 'Enter') {
        let target = null;
        if (index >= 0) {
          target = inputs[index];
        } else if (focused === search && this.query.trim() !== '') {
          // from the search Enter adds: the first match not chosen yet (a focused item toggles,
          // like Space); without a search nothing is a match
          target = inputs.find(input => !input.checked) || null;
        }
        const itemKey = target ? target.getAttribute('data-key') : null;
        if (itemKey !== null || search && focused === search) {
          // in a form Enter would send it, also from a search without a match
          event.preventDefault();
        }
        if (itemKey !== null) {
          this.$emit('toggle', itemKey);
        }
      }
    },
    focusInput(input) {
      input.focus();
      if (typeof input.scrollIntoView === 'function') {
        input.scrollIntoView({
          block: 'nearest'
        });
      }
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SearchableList.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SearchableList.vue



SearchableListvue_type_script_lang_ts.render = SearchableListvue_type_template_id_3a7924b7_render

/* harmony default export */ var SearchableList = (SearchableListvue_type_script_lang_ts);
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/availability.ts


/**
 * Why a dimension cannot go into a slot (translation key), or null: it is in another slot or the
 * pivot, or it is an action dimension without actions in common with another chosen one.
 */
function dimensionReasons(state, catalog, slot) {
  const otherIds = state.dimensions.filter((_, i) => i !== slot);
  const others = catalog.dimensions.filter(d => otherIds.includes(d.id) || d.id === state.pivot);
  const reasons = {};
  catalog.dimensions.forEach(dimension => {
    let reason = null;
    if (otherIds.includes(dimension.id) || dimension.id === state.pivot) {
      reason = 'FeinwerkDataExploration_ReasonAlreadyChosen';
    } else if (others.some(other => !commonActions(other, dimension))) {
      reason = 'FeinwerkDataExploration_ReasonNoCommonActions';
    }
    reasons[dimension.id] = reason;
  });
  return reasons;
}
/**
 * Why a metric cannot be chosen (translation key), or null. An action metric counts rows of one
 * kind, and every chosen action dimension must be able to have that kind, otherwise the column is
 * always 0.
 *
 * @param maxMetrics how many the setup offers (setupLimits.ts)
 */
function metricReasons(state, catalog, maxMetrics = LIVE_LIMITS.metrics) {
  const actionDimensions = catalog.dimensions.filter(d => (state.dimensions.includes(d.id) || d.id === state.pivot) && d.kinds.length);
  const columns = pivotColumns(state.pivot, state.pivotLimit);
  const reasons = {};
  catalog.metrics.forEach(metric => {
    let reason = null;
    if (!state.metrics.includes(metric.id) && state.metrics.length >= maxMetrics) {
      reason = 'FeinwerkDataExploration_ReasonMaxMetrics';
    } else if (!state.metrics.includes(metric.id) && columns * (state.metrics.length + 1) > MAX_PIVOT_CELLS) {
      // rows and pivot: pivot values times metrics at most 60
      reason = 'FeinwerkDataExploration_ReasonPivotCells';
    } else if (metric.kind !== null && actionDimensions.some(d => !d.kinds.includes(metric.kind))) {
      reason = 'FeinwerkDataExploration_ReasonMetricNeverMatches';
    }
    reasons[metric.id] = reason;
  });
  return reasons;
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/DimensionPicker.vue?vue&type=script&lang=ts







/* harmony default export */ var DimensionPickervue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    SearchableList: SearchableList
  },
  props: {
    catalog: {
      type: Object,
      required: true
    },
    state: {
      type: Object,
      required: true
    },
    /** how much the setup offers (more with fast data) */
    limits: {
      type: Object,
      default: () => LIVE_LIMITS
    }
  },
  emits: ['change'],
  data() {
    return {
      /**
       * whose list is open: a dimension's (to replace it), or the one after the last (to add one);
       * the page opens it too ("Break down")
       */
      openSlot: null,
      /** the row and its buttons (the first usable one) that get the focus after the change */
      refocus: null,
      /** where a moved dimension stands now, for screen readers */
      moved: ''
    };
  },
  watch: {
    /** other dimensions, not merely another state with the same ones */
    order() {
      const {
        refocus
      } = this;
      if (refocus) {
        this.refocus = null;
        this.$nextTick(() => this.focusRow(refocus.row, refocus.buttons));
        return;
      }
      // changed elsewhere: an open list would stand for another place now
      this.openSlot = null;
      this.moved = '';
    }
  },
  computed: {
    dimensions() {
      return this.state.dimensions;
    },
    order() {
      return this.dimensions.join(',');
    },
    /** also over it: a link may have more than the setup offers now */
    atLimit() {
      return this.dimensions.length >= this.limits.dimensions;
    },
    limitNote() {
      const {
        length
      } = this.dimensions;
      const limit = this.limits.dimensions;
      if (length > limit) {
        return this.limits.unsure ? '' : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_DimensionLimitOver', String(limit), String(length));
      }
      return this.atLimit ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_DimensionLimitNote', String(limit)) : '';
    },
    /** the first place in the list only fast data answers; -1 where the setup offers none */
    fastFrom() {
      return this.limits.dimensions > LIVE_LIMITS.dimensions ? LIVE_LIMITS.dimensions : -1;
    },
    isAdding() {
      return !this.atLimit && this.openSlot === this.dimensions.length;
    }
  },
  methods: {
    titleText: titleText,
    translate: external_CoreHome_["translate"],
    nameOf(id) {
      const dimension = this.catalog.dimensions.find(d => d.id === id);
      return dimension ? dimension.name : id;
    },
    /** With the line's words, where only a button or a message is read out. */
    nameWithNote(id, index) {
      const name = this.nameOf(id);
      return this.fastFrom >= 0 && index >= this.fastFrom ? `${name} (${Object(external_CoreHome_["translate"])('FeinwerkDataExploration_OnlyWithFastData')})` : name;
    },
    toggle(slot, click) {
      if (click && this.openSlot !== slot) {
        // it would cover the first line of the list, which says the same
        closeTooltip(click.currentTarget);
      }
      this.openSlot = this.openSlot === slot ? null : slot;
    },
    /** Escape beside the open list, on the button that opened it */
    closeOpen() {
      if (this.openSlot !== null) {
        this.close(this.openSlot);
      }
    },
    /** Escape in the list: close it and give the focus back to its button */
    close(slot) {
      this.openSlot = null;
      this.$nextTick(() => {
        if (slot < this.dimensions.length) {
          this.focusRow(slot, ['name']);
          return;
        }
        const add = this.$el.querySelector('.fwde-dimlist__add');
        if (add) {
          add.focus();
        }
      });
    },
    focusRow(row, buttons) {
      const rows = this.$el.querySelectorAll('.fwde-dimlist__row');
      const element = rows[Math.min(row, rows.length - 1)];
      const target = element && buttons.concat(['name']).map(button => element.querySelector(`.fwde-dimlist__${button}`)).find(button => button && !button.disabled);
      if (target) {
        target.focus();
      }
    },
    items(slot) {
      const reasons = dimensionReasons(this.state, this.catalog, slot);
      return this.catalog.dimensions.map(d => ({
        key: d.id,
        label: d.name,
        group: GROUP_KEYS[d.group] ? Object(external_CoreHome_["translate"])(GROUP_KEYS[d.group]) : d.group,
        reason: reasons[d.id]
      }));
    },
    choose(slot, id) {
      if (this.dimensions[slot] === id) {
        this.close(slot);
        return;
      }
      const dimensions = [...this.dimensions];
      dimensions[slot] = id;
      this.change(dimensions, slot, ['name']);
    },
    move(index, step) {
      const dimensions = [...this.dimensions];
      const [id] = dimensions.splice(index, 1);
      const to = index + step;
      dimensions.splice(to, 0, id);
      // the same button again; at the end of the list the one that leads back
      this.change(dimensions, to, step < 0 ? ['up', 'down'] : ['down', 'up']);
      this.moved = Object(external_CoreHome_["translate"])('FeinwerkDataExploration_DimensionMoved', this.nameWithNote(id, to), String(to + 1), String(dimensions.length));
    },
    remove(index) {
      this.change(this.dimensions.filter((_, i) => i !== index), index, ['remove']);
    },
    change(dimensions, row, buttons) {
      this.openSlot = null;
      this.moved = '';
      this.refocus = {
        row,
        buttons
      };
      this.$emit('change', dimensions);
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/DimensionPicker.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/DimensionPicker.vue



DimensionPickervue_type_script_lang_ts.render = DimensionPickervue_type_template_id_682b9f66_render

/* harmony default export */ var DimensionPicker = (DimensionPickervue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/CompareSetup.vue?vue&type=template&id=6f9a9996

const CompareSetupvue_type_template_id_6f9a9996_hoisted_1 = {
  key: 0,
  class: "fwde-section fwde-comparesetup"
};
const CompareSetupvue_type_template_id_6f9a9996_hoisted_2 = {
  class: "fwde-section__title"
};
const CompareSetupvue_type_template_id_6f9a9996_hoisted_3 = {
  key: 0,
  class: "fwde-section__count"
};
const CompareSetupvue_type_template_id_6f9a9996_hoisted_4 = ["aria-label"];
const CompareSetupvue_type_template_id_6f9a9996_hoisted_5 = ["title"];
const CompareSetupvue_type_template_id_6f9a9996_hoisted_6 = ["aria-label", "title", "onClick"];
const CompareSetupvue_type_template_id_6f9a9996_hoisted_7 = {
  class: "fwde-comparesetup__adds"
};
const CompareSetupvue_type_template_id_6f9a9996_hoisted_8 = ["title", "aria-expanded", "onClick"];
const CompareSetupvue_type_template_id_6f9a9996_hoisted_9 = ["aria-label"];
const CompareSetupvue_type_template_id_6f9a9996_hoisted_10 = {
  key: 0,
  id: "fwde-comparesetup-limit",
  class: "fwde-comparesetup__limit"
};
const CompareSetupvue_type_template_id_6f9a9996_hoisted_11 = {
  key: 2,
  class: "fwde-comparesetup__how"
};
function CompareSetupvue_type_template_id_6f9a9996_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_SearchableList = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SearchableList");
  return _ctx.chosen.length || _ctx.kinds.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("section", CompareSetupvue_type_template_id_6f9a9996_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("h3", CompareSetupvue_type_template_id_6f9a9996_hoisted_2, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_Compare')) + " ", 1), _ctx.columns > 1 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", CompareSetupvue_type_template_id_6f9a9996_hoisted_3, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_CompareColumns', _ctx.columns, _ctx.maxColumns)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), _ctx.chosen.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("ul", {
    key: 0,
    class: "fwde-chosen",
    "aria-label": _ctx.translate('General_Comparisons')
  }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.chosen, (comparison, place) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
      key: `${comparison.kind}-${comparison.index}`,
      class: "fwde-chip fwde-chip--metric"
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(_ctx.icon(comparison.kind)),
      "aria-hidden": "true"
    }, null, 2), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
      class: "fwde-chosen__label",
      title: _ctx.titleText(comparison.title)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(comparison.title), 9, CompareSetupvue_type_template_id_6f9a9996_hoisted_5), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwde-chosen__remove",
      "aria-label": _ctx.translate('FeinwerkDataExploration_RemoveMetric', comparison.title),
      title: _ctx.titleText(_ctx.translate('FeinwerkDataExploration_RemoveMetric', comparison.title)),
      onClick: $event => _ctx.remove(comparison, place)
    }, "×", 8, CompareSetupvue_type_template_id_6f9a9996_hoisted_6)]);
  }), 128))], 8, CompareSetupvue_type_template_id_6f9a9996_hoisted_4)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", CompareSetupvue_type_template_id_6f9a9996_hoisted_7, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.kinds, kind => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: kind,
      type: "button",
      class: "fwde-button fwde-comparesetup__add",
      title: _ctx.how(kind) || undefined,
      "aria-expanded": _ctx.opensList(kind) ? _ctx.listed.length > 0 : undefined,
      onClick: $event => _ctx.add(kind)
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(_ctx.changesPeriod(kind) ? 'icon-calendar' : 'icon-add'),
      "aria-hidden": "true"
    }, null, 2), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.addLabel(kind)), 1)], 8, CompareSetupvue_type_template_id_6f9a9996_hoisted_8);
  }), 128))]), _ctx.listed.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    key: 1,
    ref: "list",
    class: "fwde-picker__panel fwde-comparesetup__segments",
    role: "group",
    "aria-label": _ctx.translate('FeinwerkDataExploration_Compare')
  }, [_ctx.full ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", CompareSetupvue_type_template_id_6f9a9996_hoisted_10, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_CompareFull')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_SearchableList, {
    items: _ctx.items,
    selected: _ctx.ticked,
    multiple: true,
    searchable: _ctx.listed.length > _ctx.SHORT_LIST,
    "search-label": _ctx.translate('FeinwerkDataExploration_SearchSegments'),
    onToggle: _ctx.toggleSegment,
    onClose: _ctx.closeSegments
  }, null, 8, ["items", "selected", "searchable", "search-label", "onToggle", "onClose"])], 8, CompareSetupvue_type_template_id_6f9a9996_hoisted_9)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), !_ctx.chosen.length && _ctx.hint ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", CompareSetupvue_type_template_id_6f9a9996_hoisted_11, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.hint), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/CompareSetup.vue?vue&type=template&id=6f9a9996

// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/compareSetup.ts

/** what opens Matomo's segment list and its calendar, as Matomo's own keyboard shortcuts do */
const OPENERS = {
  segment: '.segmentListContainer .segmentationContainer .title',
  period: '#periodString .title'
};
/**
 * What the user compares with, in Matomo's order: the segments, then the periods, both without the
 * page's own. A segment Matomo has no name for (unknownTitle) is named by its definition.
 */
function chosenComparisons(segments, periods, unknownTitle) {
  const chosen = (kind, list) => list.map((entry, index) => ({
    kind,
    index,
    title: entry.title === unknownTitle ? entry.params.segment || entry.title : entry.title
  })).slice(1);
  return [...chosen('segment', segments), ...chosen('period', periods)];
}
/** Matomo's URL parameters without one compared period (Matomo's list removes segments only). */
function withoutPeriod(hash, index) {
  // the page's own period is no entry of the parameters
  const others = value => asList(value).filter((entry, i) => i !== index - 1);
  return Object.assign(Object.assign({}, hash), {}, {
    comparePeriods: others(hash.comparePeriods),
    compareDates: others(hash.compareDates)
  });
}
function selectorOpener(kind) {
  return document.querySelector(OPENERS[kind]);
}
/** The selector that is open: the user is choosing in it. */
function openedSelector() {
  const kinds = ['segment', 'period'];
  return kinds.find(kind => {
    var _selectorOpener;
    return !!((_selectorOpener = selectorOpener(kind)) !== null && _selectorOpener !== void 0 && _selectorOpener.closest('.expanded'));
  }) || null;
}
/**
 * What Matomo's segment list offers to compare; 'some' too while Matomo has not drawn it, or while
 * a search in it leaves segments out.
 */
function savedSegments() {
  const search = document.querySelector('.segmentListContainer .segmentFilterContainer input');
  if (search && search.value) {
    return 'some';
  }
  const items = [...document.querySelectorAll('.segmentListContainer .segmentList li[data-idsegment]')];
  if (!items.length || items.some(item => item.getAttribute('data-idsegment'))) {
    return 'some';
  }
  return document.querySelector('.segmentListContainer .add_new_segment') ? 'none-create' : 'none';
}
function compareSetup_decoded(definition) {
  try {
    return decodeURIComponent(definition);
  } catch (e) {
    return definition;
  }
}
/**
 * The saved segments as Matomo lists them on the page ("All visits" first, with an empty
 * definition): its names, its order, only what the user may see. Two with the same definition would
 * be the same column: only the last one, whose name Matomo's comparison takes. Empty while there is
 * none, or while a search in Matomo's list leaves some out.
 */
function listedSegments() {
  const search = document.querySelector('.segmentListContainer .segmentFilterContainer input');
  if (search && search.value) {
    return [];
  }
  const items = document.querySelectorAll('.segmentListContainer .segmentList li[data-definition]');
  const listed = Array.from(items).map(item => {
    var _item$querySelector;
    return {
      definition: item.getAttribute('data-definition') || '',
      name: (((_item$querySelector = item.querySelector('.segname')) === null || _item$querySelector === void 0 ? void 0 : _item$querySelector.textContent) || '').trim()
    };
  }).filter(segment => segment.name !== '').filter((segment, index, named) => !named.slice(index + 1).some(later => compareSetup_decoded(later.definition) === compareSetup_decoded(segment.definition)));
  return listed.some(segment => segment.definition !== '') ? listed : [];
}
/** Whether Matomo compares as many segments as it can, the page's own one included. */
function atSegmentLimit(count) {
  var _piwik$config;
  const {
    piwik
  } = window;
  const besides = Number(piwik === null || piwik === void 0 || (_piwik$config = piwik.config) === null || _piwik$config === void 0 ? void 0 : _piwik$config.data_comparison_segment_limit);
  return Number.isFinite(besides) && count > besides;
}
/** The place of a segment in Matomo's comparison list, -1 for one that is not in it. */
function placeOfSegment(definition, segments) {
  // Matomo keeps a definition as it came, encoded or not
  return segments.findIndex(entry => compareSetup_decoded(entry.params.segment || '') === compareSetup_decoded(definition));
}
/** How long the way back waits for the new page: a page left meanwhile gets nothing later. */
const compareSetup_WAIT_MS = 30000;
let compareSetup_left = null;
function compareSetup_compared(hash) {
  return JSON.stringify([hash.compareSegments, hash.comparePeriods, hash.compareDates].map(asList));
}
function rememberWayBack(way, hash) {
  compareSetup_left = Object.assign(Object.assign({}, way), {}, {
    compared: compareSetup_compared(hash),
    until: Infinity
  });
}
function forgetWayBack() {
  compareSetup_left = null;
}
/** The block goes: without another comparison in the address the user went elsewhere. */
function blockGone(hash) {
  if (compareSetup_left && compareSetup_left.compared === compareSetup_compared(hash)) {
    compareSetup_left = null;
  } else if (compareSetup_left) {
    compareSetup_left.until = Date.now() + compareSetup_WAIT_MS;
  }
}
function wayBack(hash) {
  return compareSetup_left && compareSetup_left.compared !== compareSetup_compared(hash) && Date.now() < compareSetup_left.until ? compareSetup_left : null;
}
/** Whether the page drawn again shows the setup, as it was when the comparison came or went. */
function comesBackOpen(hash) {
  const way = wayBack(hash);
  return !!way && way.setupOpen;
}
/** The way back for the block drawn again, once. */
function takeWayBack(hash) {
  const way = wayBack(hash);
  compareSetup_left = null;
  return way;
}
function focusIsNowhere() {
  return !document.activeElement || document.activeElement === document.body;
}
/** Whether the focus is nowhere, or still in the selector of Matomo the comparison came from. */
function focusIsFree() {
  var _document$activeEleme;
  return focusIsNowhere() || !!((_document$activeEleme = document.activeElement) !== null && _document$activeEleme !== void 0 && _document$activeEleme.closest('.segmentListContainer, #periodString'));
}
/** The compared periods of the address as they stand there; everything else in it may change. */
function comparedPeriods() {
  return window.location.hash.split(/[?&]/).filter(part => /^compare(Periods|Dates)/.test(part)).join('&');
}
/**
 * Ticks the calendar's "Compare to", so that only the choice and Apply are left. A calendar closed
 * without Apply gets its box back: the tick would stay, and the next period chosen there would
 * bring a comparison nobody asked for.
 */
function tickCompareTo(box, opener) {
  if (box.checked || box.disabled) {
    return;
  }
  // a click, as Matomo hears of the change only then
  box.click();
  const panel = opener.closest('.expanded');
  if (!panel) {
    return;
  }
  const before = comparedPeriods();
  const closed = new MutationObserver(() => {
    if (panel.classList.contains('expanded')) {
      return;
    }
    closed.disconnect();
    // Apply closes the calendar and writes the comparison into the address in the same step
    if (box.checked && comparedPeriods() === before) {
      box.click();
    }
  });
  closed.observe(panel, {
    attributes: true,
    attributeFilter: ['class']
  });
}
/**
 * Opens Matomo's selector and moves the focus there, wherever the page is scrolled to: the calendar
 * down to its "Compare to", ticked. One that is open stays open (its title would close it).
 */
function openSelector(kind) {
  const opener = selectorOpener(kind);
  if (!opener) {
    return;
  }
  if (!opener.closest('.expanded')) {
    opener.click();
  }
  const box = kind === 'period' ? document.getElementById('comparePeriodTo') : null;
  if (box) {
    tickCompareTo(box, opener);
    box.focus({
      preventScroll: true
    });
  } else {
    // a focus the selector moved inside stays
    const panel = opener.closest('.expanded');
    if (!panel || !panel.contains(document.activeElement)) {
      opener.focus();
    }
  }
  const target = box || opener;
  if (target.scrollIntoView) {
    target.scrollIntoView({
      block: 'center'
    });
  }
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/lists.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/** up to this many entries a list is seen at a glance: no search above it */
const SHORT_LIST = 8;
/** Brings a list just opened into view, as little as it takes. */
function showList(list) {
  const element = list;
  if (element && element.scrollIntoView) {
    element.scrollIntoView({
      block: 'nearest'
    });
  }
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/CompareSetup.vue?vue&type=script&lang=ts








/* harmony default export */ var CompareSetupvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    SearchableList: SearchableList
  },
  props: {
    /** Matomo's comparison lists, the page's own segment and period first */
    segments: {
      type: Array,
      required: true
    },
    periods: {
      type: Array,
      required: true
    },
    /** the table's columns now and at most */
    columns: {
      type: Number,
      default: 0
    },
    maxColumns: {
      type: Number,
      default: 0
    },
    /** the setup was opened (narrow screens show it closed at first) */
    setupOpen: {
      type: Boolean,
      default: false
    },
    /** what stands above the block is there: until then it may still be pushed down */
    settled: {
      type: Boolean,
      default: true
    }
  },
  emits: ['remove-period'],
  data() {
    return {
      /** the selectors this page has (a page opened without Matomo's header has none) */
      kinds: [],
      saved: 'some',
      /** the open list of saved segments, by their definition; empty while it is closed */
      listed: [],
      SHORT_LIST: SHORT_LIST,
      /**
       * where the way back has put the focus, while the block may still move: the element, its
       * place in the window if it has to keep it, and how far the page was scrolled then
       */
      returned: null
    };
  },
  mounted() {
    this.kinds = ['segment', 'period'].filter(kind => selectorOpener(kind));
    this.saved = savedSegments();
    const way = takeWayBack(external_CoreHome_["MatomoUrl"].hashParsed.value);
    if (way) {
      this.$nextTick(() => this.goOn(way));
    }
  },
  beforeUnmount() {
    blockGone(external_CoreHome_["MatomoUrl"].hashParsed.value);
  },
  watch: {
    /** a focus the way back has put here follows the block down */
    settled: {
      flush: 'post',
      handler(settled) {
        const {
          returned
        } = this;
        this.returned = null;
        if (!settled || !returned || returned.to !== document.activeElement) {
          return;
        }
        if (returned.top === undefined) {
          returned.to.scrollIntoView({
            block: 'nearest'
          });
        } else if (window.scrollY === returned.scrolled) {
          // the user has not scrolled since
          this.keepAt(returned.to, returned.top);
        }
      }
    },
    /** "Show result": what comes now does not come from the block */
    setupOpen(open) {
      if (!open) {
        forgetWayBack();
      }
    }
  },
  computed: {
    chosen() {
      return chosenComparisons(this.segments, this.periods, Object(external_CoreHome_["translate"])('General_Unknown'));
    },
    /** why the block lists no segments; the calendar explains itself */
    hint() {
      return this.kinds.includes('segment') ? this.how('segment') : '';
    },
    /** no place for another segment (a column in every period), in the table or in Matomo */
    full() {
      const more = Math.max(this.periods.length, 1);
      return this.maxColumns > 0 && this.columns + more > this.maxColumns || atSegmentLimit(this.segments.length);
    },
    /** the saved segments; at the limit only the compared ones can be changed */
    items() {
      return this.listed.map(item => this.full && !this.ticked.includes(item.key) ? Object.assign(Object.assign({}, item), {}, {
        reason: 'FeinwerkDataExploration_CompareFull',
        quietReason: true,
        describedBy: 'fwde-comparesetup-limit'
      }) : item);
    },
    /** the listed segments that are compared */
    ticked() {
      return this.listed.map(item => item.key).filter(definition => placeOfSegment(definition, this.segments) > 0);
    }
  },
  methods: {
    titleText: titleText,
    translate: external_CoreHome_["translate"],
    /** what to do once Matomo's selector is open; the block's own list needs no words */
    how(kind) {
      if (kind === 'period') {
        return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ComparePeriodHow');
      }
      if (this.saved === 'some') {
        return '';
      }
      if (this.saved === 'none-create') {
        return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_CompareNoSegmentsCreate', Object(external_CoreHome_["translate"])('SegmentEditor_AddNewSegment'));
      }
      return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_CompareNoSegments');
    },
    /** Matomo's calendar compares with one period: another choice there takes the place of it */
    changesPeriod(kind) {
      return kind === 'period' && this.periods.length > 1;
    },
    addLabel(kind) {
      if (kind === 'segment') {
        return Object(external_CoreHome_["translate"])('General_Segment');
      }
      return Object(external_CoreHome_["translate"])(this.changesPeriod(kind) ? 'FeinwerkDataExploration_ComparePeriodChange' : 'General_Period');
    },
    /**
     * After Matomo has drawn the page again: on to the next comparison in the list, or to the
     * button that adds one; a segment ticked in the block's list opens that list again. One added
     * in Matomo's selector leaves a wide page at its top, where that selector is.
     * A user who has opened a selector again meanwhile goes on there, and comes back afterwards;
     * one that merely stayed open while a comparison was removed does not count.
     */
    goOn(way) {
      const choosing = openedSelector();
      if (choosing && (way.removed < 0 || !focusIsNowhere())) {
        this.remember(-1, choosing);
        return;
      }
      const root = this.$el;
      const elsewhere = way.removed < 0 && !way.setupOpen && way.listed === undefined;
      if (elsewhere || !root.querySelectorAll || !focusIsFree()) {
        return;
      }
      const adds = root.querySelectorAll('.fwde-comparesetup__add');
      if (way.listed !== undefined && this.openList()) {
        // one taken out may have no room now: the button that opened the list takes the focus
        this.$nextTick(() => {
          const input = this.listedInput(way.listed);
          if (input) {
            this.backTo(input, way.top);
          } else {
            this.backTo(adds[this.kinds.indexOf('segment')]);
          }
        });
        return;
      }
      const chips = root.querySelectorAll('.fwde-chosen__remove');
      this.backTo(way.removed >= 0 && chips.length ? chips[Math.min(way.removed, chips.length - 1)] : adds[Math.max(this.kinds.indexOf(way.kind), 0)]);
    },
    /** the focus back on a control, with top at the place in the window it had before */
    backTo(target, top) {
      if (!target) {
        return;
      }
      target.focus();
      if (top !== undefined) {
        this.keepAt(target, top);
      }
      this.returned = this.settled ? null : {
        to: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["markRaw"])(target),
        top,
        scrolled: window.scrollY
      };
    },
    /** scrolls the page so that the element stands there: the mouse is still over it */
    keepAt(target, top) {
      window.scrollBy(0, target.getBoundingClientRect().top - top);
      const missing = target.getBoundingClientRect().top - top;
      if (missing >= 1 && this.holdPage(missing)) {
        window.scrollBy(0, missing);
      }
    },
    /**
     * While the result loads the page is shorter than it was, too short to be scrolled that far:
     * it keeps that much room below, which the result then fills.
     */
    holdPage(missing) {
      const page = this.$el.closest('.fwde-page');
      if (!page) {
        return false;
      }
      const end = document.documentElement.scrollHeight + missing;
      const start = page.getBoundingClientRect().top + window.scrollY;
      page.style.minHeight = `${Math.ceil(end - start)}px`;
      return true;
    },
    /** the checkbox of a listed segment, if it can be ticked */
    listedInput(definition) {
      const inputs = this.$el.querySelectorAll('.fwde-list__input');
      return Array.from(inputs).find(input => input.getAttribute('data-key') === definition && !input.disabled);
    },
    /** the segments open in the block (Matomo's own selector is no part of it) */
    opensList(kind) {
      return kind === 'segment' && this.saved === 'some';
    },
    add(kind) {
      const open = this.listed.length > 0;
      this.listed = [];
      if (kind === 'segment') {
        if (open) {
          return;
        }
        if (this.openList()) {
          this.$nextTick(() => showList(this.$refs.list));
          return;
        }
      }
      this.remember(-1, kind);
      openSelector(kind);
    },
    /** the saved segments to tick; false while there is none to list */
    openList() {
      // the page's own segment has nothing to be compared with
      this.listed = listedSegments().filter(({
        definition
      }) => placeOfSegment(definition, this.segments) !== 0).map(({
        definition,
        name
      }) => ({
        key: definition,
        label: name,
        group: '',
        reason: null
      }));
      return this.listed.length > 0;
    },
    /** a tick compares the segment, another one takes it out again */
    toggleSegment(definition) {
      const index = placeOfSegment(definition, this.segments);
      const input = this.listedInput(definition);
      const top = input ? input.getBoundingClientRect().top : -1;
      // chosen by keyboard it may be out of the window: then the focus brings it in
      this.remember(-1, 'segment', definition, top >= 0 && top < window.innerHeight ? top : undefined);
      if (index > 0) {
        external_CoreHome_["ComparisonsStoreInstance"].removeSegmentComparison(index);
      } else {
        external_CoreHome_["ComparisonsStoreInstance"].addSegmentComparison({
          segment: definition
        });
      }
    },
    /** Escape in the list: close it, the focus back on its button */
    closeSegments() {
      this.listed = [];
      this.$nextTick(() => {
        const at = this.kinds.indexOf('segment');
        const root = this.$el;
        const button = root.querySelectorAll('.fwde-comparesetup__add')[at];
        if (button) {
          button.focus();
        }
      });
    },
    remember(removed, kind, listed, top) {
      const setupOpen = this.setupOpen && matchesMedia(NARROW_PAGE_QUERY);
      rememberWayBack({
        removed,
        kind,
        setupOpen,
        listed,
        top
      }, external_CoreHome_["MatomoUrl"].hashParsed.value);
    },
    icon(kind) {
      return kind === 'segment' ? 'icon-segment' : 'icon-calendar';
    },
    remove({
      kind,
      index
    }, place) {
      this.remember(place, kind);
      if (kind === 'segment') {
        external_CoreHome_["ComparisonsStoreInstance"].removeSegmentComparison(index);
      } else {
        this.$emit('remove-period', index);
      }
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/CompareSetup.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/CompareSetup.vue



CompareSetupvue_type_script_lang_ts.render = CompareSetupvue_type_template_id_6f9a9996_render

/* harmony default export */ var CompareSetup = (CompareSetupvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/ExampleQuestions.vue?vue&type=template&id=e660a8b2

const ExampleQuestionsvue_type_template_id_e660a8b2_hoisted_1 = {
  key: 0,
  class: "fwde-examples"
};
const ExampleQuestionsvue_type_template_id_e660a8b2_hoisted_2 = {
  class: "fwde-examples__title"
};
const ExampleQuestionsvue_type_template_id_e660a8b2_hoisted_3 = ["aria-current", "onClick"];
function ExampleQuestionsvue_type_template_id_e660a8b2_render(_ctx, _cache, $props, $setup, $data, $options) {
  return _ctx.questions.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", ExampleQuestionsvue_type_template_id_e660a8b2_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", ExampleQuestionsvue_type_template_id_e660a8b2_hoisted_2, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_Examples')), 1), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.questions, question => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: question.key,
      type: "button",
      class: "fwde-examples__link",
      "aria-current": _ctx.isShown(question.setup, _ctx.state) ? 'true' : undefined,
      onClick: $event => _ctx.$emit('open', question.setup)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(`FeinwerkDataExploration_${question.key}`)), 9, ExampleQuestionsvue_type_template_id_e660a8b2_hoisted_3);
  }), 128))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ExampleQuestions.vue?vue&type=template&id=e660a8b2

// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/examples.ts
const _excluded = ["key"];
function _objectWithoutProperties(source, excluded) { if (source == null) return {}; var target = _objectWithoutPropertiesLoose(source, excluded); var key, i; if (Object.getOwnPropertySymbols) { var sourceSymbolKeys = Object.getOwnPropertySymbols(source); for (i = 0; i < sourceSymbolKeys.length; i++) { key = sourceSymbolKeys[i]; if (excluded.indexOf(key) >= 0) continue; if (!Object.prototype.propertyIsEnumerable.call(source, key)) continue; target[key] = source[key]; } } return target; }
function _objectWithoutPropertiesLoose(source, excluded) { if (source == null) return {}; var target = {}; var sourceKeys = Object.keys(source); var key, i; for (i = 0; i < sourceKeys.length; i++) { key = sourceKeys[i]; if (excluded.indexOf(key) >= 0) continue; target[key] = source[key]; } return target; }
/** at most this many goals side by side, so the table still fits */
const MAX_GOALS = 4;
/** only the rows with a value in this column (no pages without events, visits without campaign) */
const only = target => ({
  filters: [{
    target,
    operator: 'notEmpty',
    value: '',
    group: 0
  }],
  groupMatch: ['all']
});
/**
 * Questions Matomo's own reports do not answer, as complete setups of the page: those the website
 * has the dimensions and metrics for. While comparing the page shows no pivot, so the devices are a
 * second row dimension then.
 */
function examples(catalog, comparing = false) {
  const goals = catalog.metrics.map(metric => metric.id).filter(id => /^goal_(\d+|ecommerceOrder)_nb_conversions$/.test(id)).slice(0, MAX_GOALS);
  const setups = [Object.assign(Object.assign({
    key: 'ExampleChannelsByDevice'
  }, comparing ? {
    dimensions: ['channelType', 'deviceType']
  } : {
    dimensions: ['channelType'],
    pivot: 'deviceType'
  }), {}, {
    metrics: ['nb_visits']
  }), {
    key: 'ExampleEntryPagesByChannel',
    dimensions: ['entryPageUrl', 'channelType'],
    metrics: ['nb_visits', 'bounce_rate']
  }, Object.assign({
    key: 'ExampleEventsPerPage',
    dimensions: ['pageUrl', 'eventCategory'],
    metrics: ['nb_events', 'nb_visits']
  }, only('secondary_label')), Object.assign({
    key: 'ExampleCampaignsByGoals',
    dimensions: ['campaignName'],
    metrics: goals.length ? ['nb_visits', ...goals] : []
  }, only('label'))];
  const known = new Set([...catalog.dimensions, ...catalog.metrics].map(entry => entry.id));
  return setups.filter(({
    dimensions,
    metrics,
    pivot
  }) => metrics.length > 0 && [...dimensions, ...metrics, ...(pivot ? [pivot] : [])].every(id => known.has(id))).map(_ref => {
    let {
        key
      } = _ref,
      setup = _objectWithoutProperties(_ref, _excluded);
    return {
      key,
      setup: Object.assign({
        pivot: null,
        filters: [],
        match: 'all',
        groupMatch: [],
        sort: setup.metrics[0],
        sortOrder: 'desc',
        view: null,
        chartMetric: null,
        chartType: null
      }, setup)
    };
  });
}
/** whether the page shows this example: the same question, sorted and cut as the user likes */
function examples_isShown(setup, state) {
  const question = from => JSON.stringify([from.dimensions, from.metrics, from.pivot, from.filters.map(({
    target,
    operator,
    value
  }) => [target, operator, value])]);
  return question(setup) === question(state);
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/ExampleQuestions.vue?vue&type=script&lang=ts



/* harmony default export */ var ExampleQuestionsvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    catalog: {
      type: Object,
      required: true
    },
    state: {
      type: Object,
      required: true
    },
    /** Matomo's comparison is on: the page shows no pivot then */
    comparing: {
      type: Boolean,
      default: false
    }
  },
  emits: ['open'],
  computed: {
    questions() {
      return examples(this.catalog, this.comparing);
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    isShown: examples_isShown
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ExampleQuestions.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ExampleQuestions.vue



ExampleQuestionsvue_type_script_lang_ts.render = ExampleQuestionsvue_type_template_id_e660a8b2_render

/* harmony default export */ var ExampleQuestions = (ExampleQuestionsvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/MetricPicker.vue?vue&type=template&id=13c1c322

const MetricPickervue_type_template_id_13c1c322_hoisted_1 = {
  class: "fwde-picker"
};
const MetricPickervue_type_template_id_13c1c322_hoisted_2 = ["aria-label"];
const MetricPickervue_type_template_id_13c1c322_hoisted_3 = ["title"];
const MetricPickervue_type_template_id_13c1c322_hoisted_4 = ["aria-label", "title", "onClick"];
const MetricPickervue_type_template_id_13c1c322_hoisted_5 = ["id"];
function MetricPickervue_type_template_id_13c1c322_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_SearchableList = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SearchableList");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", MetricPickervue_type_template_id_13c1c322_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("ul", {
    class: "fwde-chosen",
    "aria-label": _ctx.translate('FeinwerkDataExploration_ChosenMetrics')
  }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.state.metrics, (id, index) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
      key: id,
      class: "fwde-chip fwde-chip--metric"
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
      class: "fwde-chosen__label",
      title: _ctx.titleText(_ctx.metricName(id))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.metricName(id)), 9, MetricPickervue_type_template_id_13c1c322_hoisted_3), _ctx.state.metrics.length > 1 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 0,
      type: "button",
      class: "fwde-chosen__remove",
      "aria-label": _ctx.translate('FeinwerkDataExploration_RemoveMetric', _ctx.metricName(id)),
      title: _ctx.titleText(_ctx.translate('FeinwerkDataExploration_RemoveMetric', _ctx.metricName(id))),
      onClick: $event => _ctx.remove(id, index)
    }, "×", 8, MetricPickervue_type_template_id_13c1c322_hoisted_4)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
  }), 128))], 8, MetricPickervue_type_template_id_13c1c322_hoisted_2), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", {
    id: _ctx.limitId,
    class: "fwde-chosen__limit",
    role: "status"
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.limitNote), 9, MetricPickervue_type_template_id_13c1c322_hoisted_5), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_SearchableList, {
    items: _ctx.items,
    selected: _ctx.state.metrics,
    multiple: true,
    "search-label": _ctx.translate('FeinwerkDataExploration_SearchMetrics'),
    onToggle: _ctx.toggle
  }, null, 8, ["items", "selected", "search-label", "onToggle"])]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/MetricPicker.vue?vue&type=template&id=13c1c322

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/MetricPicker.vue?vue&type=script&lang=ts






const MetricPickervue_type_script_lang_ts_GROUP_KEYS = {
  visits: 'FeinwerkDataExploration_MetricGroupVisits',
  goals: 'FeinwerkDataExploration_MetricGroupGoals',
  ecommerce: 'Goals_Ecommerce',
  actions: 'FeinwerkDataExploration_MetricGroupActions'
};
const SCOPE_GROUPS = {
  visit: 'visits',
  goal: 'goals',
  action: 'actions'
};
/** the list's order: each goal's own heading follows "Goals" */
const GROUP_ORDER = ['visits', 'goals', 'goal', 'ecommerce', 'actions'];
/** the metrics of all goals together: the list says so */
const MetricPickervue_type_script_lang_ts_ALL_GOALS_METRICS = ['nb_conversions', 'conversion_rate', 'revenue'];
/** a counter for the ids of each picker's limit note */
let pickers = 0;
/* harmony default export */ var MetricPickervue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    SearchableList: SearchableList
  },
  props: {
    catalog: {
      type: Object,
      required: true
    },
    state: {
      type: Object,
      required: true
    },
    actionScope: {
      type: Boolean,
      required: true
    },
    /** metrics an archived result leaves out (they stay chosen, the list says so) */
    leftOut: {
      type: Array,
      default: () => []
    },
    /** how much the setup offers (more with fast data) */
    limits: {
      type: Object,
      default: () => LIVE_LIMITS
    }
  },
  emits: ['change'],
  data() {
    pickers += 1;
    return {
      limitId: `fwde-chosen-limit-${pickers}`,
      /** the position of a chip removed by its ×: the focus goes to the × now there */
      refocusAt: -1
    };
  },
  watch: {
    'state.metrics': function metricsChanged() {
      if (this.refocusAt < 0) {
        return;
      }
      const at = this.refocusAt;
      this.refocusAt = -1;
      this.$nextTick(() => this.focusChip(at));
    }
  },
  computed: {
    /** every metric is taken: the other metrics cannot be chosen, the note says so once */
    atLimit() {
      return this.state.metrics.length >= this.limits.metrics;
    },
    limitNote() {
      const {
        length
      } = this.state.metrics;
      const limit = this.limits.metrics;
      if (length > limit) {
        return this.limits.unsure ? '' : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_MetricLimitOver', String(limit), String(length));
      }
      return this.atLimit ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_MetricLimitNote', String(limit)) : '';
    },
    items() {
      const reasons = metricReasons(this.state, this.catalog, this.limits.metrics);
      const entries = this.catalog.metrics.map((m, index) => {
        const group = m.group || SCOPE_GROUPS[m.scope];
        let label = this.actionScope && m.nameInActionScope ? m.nameInActionScope : m.name;
        let heading = Object(external_CoreHome_["translate"])(MetricPickervue_type_script_lang_ts_GROUP_KEYS[group]);
        let rank = GROUP_ORDER.indexOf(group);
        if (m.idGoal) {
          // a goal's metric is named "<goal name>: <column>" (MetricDefinition::label): the goal
          // becomes the heading, the search finds it there too
          const cut = m.name.lastIndexOf(': ');
          heading = Object(external_CoreHome_["translate"])('FeinwerkDataExploration_MetricGroupGoal', m.name.substring(0, cut));
          label = m.name.substring(cut + 2);
          rank = GROUP_ORDER.indexOf('goal');
        } else if (MetricPickervue_type_script_lang_ts_ALL_GOALS_METRICS.includes(m.id)) {
          label = Object(external_CoreHome_["translate"])('FeinwerkDataExploration_MetricAllGoals', label);
        }
        const item = {
          key: m.id,
          label,
          group: heading,
          reason: reasons[m.id],
          // the limit is said once above the list, not under each metric (its tooltip keeps it)
          quietReason: reasons[m.id] === 'FeinwerkDataExploration_ReasonMaxMetrics',
          describedBy: reasons[m.id] === 'FeinwerkDataExploration_ReasonMaxMetrics' ? this.limitId : undefined,
          description: m.description
        };
        if (this.leftOut.includes(m.id)) {
          item.note = Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ArchivedLeftOutMetric');
        }
        return {
          rank,
          index,
          item
        };
      });
      return entries.sort((a, b) => a.rank - b.rank || a.index - b.index).map(e => e.item);
    }
  },
  methods: {
    titleText: titleText,
    translate: external_CoreHome_["translate"],
    /** a chip's name: the metric as the table heads its column */
    metricName(id) {
      const metric = this.catalog.metrics.find(m => m.id === id);
      if (!metric) {
        return id;
      }
      return this.actionScope && metric.nameInActionScope ? metric.nameInActionScope : metric.name;
    },
    /** a chip's ×: the metric goes, the focus stays among the chips (the button itself is gone) */
    remove(id, index) {
      this.refocusAt = index;
      this.toggle(id);
    },
    /** the × at this position or the last one; with one metric left (no ×) the metric search */
    focusChip(index) {
      const buttons = this.$el.querySelectorAll('.fwde-chosen__remove');
      const button = buttons[Math.min(index, buttons.length - 1)];
      if (button) {
        button.focus();
        return;
      }
      // the list's search field (its other inputs are the metrics' checkboxes)
      const search = this.$el.querySelector('.fwde-list input:not(.fwde-list__input)');
      if (search) {
        search.focus();
      }
    },
    toggle(id) {
      const metrics = this.state.metrics.includes(id) ? this.state.metrics.filter(m => m !== id) : [...this.state.metrics, id];
      if (metrics.length) {
        this.$emit('change', metrics);
      }
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/MetricPicker.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/MetricPicker.vue



MetricPickervue_type_script_lang_ts.render = MetricPickervue_type_template_id_13c1c322_render

/* harmony default export */ var MetricPicker = (MetricPickervue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/FilterPanel.vue?vue&type=template&id=7d8995e8

const FilterPanelvue_type_template_id_7d8995e8_hoisted_1 = {
  type: "submit",
  form: "fwde-filterpanel-form",
  class: "btn fwci-primary fwde-filters__apply"
};
function FilterPanelvue_type_template_id_7d8995e8_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_FilterEditor = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("FilterEditor");
  const _component_SidePanel = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SidePanel");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_SidePanel, {
    open: _ctx.open,
    title: _ctx.translate('FeinwerkDataExploration_Filters'),
    "close-label": _ctx.translate('General_Close'),
    "scope-class": "fwde-page fwde-filterpanel",
    "before-escape": _ctx.closeList,
    "onUpdate:open": _ctx.onPanel
  }, {
    footer: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "btn btn-outline fwde-filters__cancel",
      onClick: _cache[4] || (_cache[4] = (...args) => _ctx.cancel && _ctx.cancel(...args))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('General_Cancel')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", FilterPanelvue_type_template_id_7d8995e8_hoisted_1, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('General_Apply')), 1)]),
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("form", {
      id: "fwde-filterpanel-form",
      class: "fwde-filterpanel__form",
      novalidate: "",
      onSubmit: _cache[3] || (_cache[3] = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withModifiers"])((...args) => _ctx.apply && _ctx.apply(...args), ["prevent"]))
    }, [_ctx.open ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_FilterEditor, {
      ref: "editor",
      key: _ctx.session,
      catalog: _ctx.catalog,
      state: _ctx.draftState,
      "action-scope": _ctx.actionScope,
      limits: _ctx.limits,
      "start-with-row": true,
      onChange: _cache[0] || (_cache[0] = $event => _ctx.draft.filters = $event),
      onMatch: _cache[1] || (_cache[1] = $event => _ctx.draft.match = $event),
      onGroupMatch: _cache[2] || (_cache[2] = $event => _ctx.draft.groupMatch = $event)
    }, null, 8, ["catalog", "state", "action-scope", "limits"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 32)]),
    _: 1
  }, 8, ["open", "title", "close-label", "before-escape", "onUpdate:open"]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FilterPanel.vue?vue&type=template&id=7d8995e8

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/FilterEditor.vue?vue&type=template&id=3a75f374

const FilterEditorvue_type_template_id_3a75f374_hoisted_1 = {
  class: "fwde-filters"
};
const FilterEditorvue_type_template_id_3a75f374_hoisted_2 = {
  key: 0,
  class: "fwde-filters__legend"
};
const FilterEditorvue_type_template_id_3a75f374_hoisted_3 = {
  class: "fwde-filters__field fwde-filters__field--target"
};
const FilterEditorvue_type_template_id_3a75f374_hoisted_4 = {
  class: "fwde-field__label"
};
const FilterEditorvue_type_template_id_3a75f374_hoisted_5 = ["value", "onChange"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_6 = ["value"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_7 = ["label"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_8 = ["value"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_9 = {
  class: "fwde-filters__field fwde-filters__field--operator"
};
const FilterEditorvue_type_template_id_3a75f374_hoisted_10 = {
  class: "fwde-field__label"
};
const FilterEditorvue_type_template_id_3a75f374_hoisted_11 = ["value", "onChange"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_12 = ["value"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_13 = {
  key: 0,
  class: "fwde-filters__field fwde-filters__field--value"
};
const FilterEditorvue_type_template_id_3a75f374_hoisted_14 = ["id"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_15 = ["id", "aria-expanded", "aria-labelledby", "aria-describedby", "onClick"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_16 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-chevron-down",
  "aria-hidden": "true"
}, null, -1);
const FilterEditorvue_type_template_id_3a75f374_hoisted_17 = {
  key: 1,
  class: "fwde-filters__field fwde-filters__field--value"
};
const FilterEditorvue_type_template_id_3a75f374_hoisted_18 = {
  class: "fwde-field__label"
};
const FilterEditorvue_type_template_id_3a75f374_hoisted_19 = ["type", "step", "maxlength", "value", "aria-invalid", "aria-describedby", "list", "onInput", "onFocus"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_20 = ["id"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_21 = ["value"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_22 = ["aria-labelledby"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_23 = {
  key: 0,
  class: "fwde-filters__unknown"
};
const FilterEditorvue_type_template_id_3a75f374_hoisted_24 = ["id"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_25 = ["id"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_26 = {
  key: 5,
  class: "fwde-filters__help"
};
const FilterEditorvue_type_template_id_3a75f374_hoisted_27 = ["title", "onClick"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_28 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-close",
  "aria-hidden": "true"
}, null, -1);
const FilterEditorvue_type_template_id_3a75f374_hoisted_29 = {
  class: "fwde-visually-hidden"
};
const FilterEditorvue_type_template_id_3a75f374_hoisted_30 = ["disabled", "title", "onClick"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_31 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-add",
  "aria-hidden": "true"
}, null, -1);
const FilterEditorvue_type_template_id_3a75f374_hoisted_32 = {
  class: "fwde-filters__actions"
};
const FilterEditorvue_type_template_id_3a75f374_hoisted_33 = ["disabled", "title"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_34 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-add",
  "aria-hidden": "true"
}, null, -1);
const FilterEditorvue_type_template_id_3a75f374_hoisted_35 = ["disabled", "title"];
const FilterEditorvue_type_template_id_3a75f374_hoisted_36 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-add",
  "aria-hidden": "true"
}, null, -1);
const FilterEditorvue_type_template_id_3a75f374_hoisted_37 = {
  key: 1,
  class: "fwde-filters__count"
};
const FilterEditorvue_type_template_id_3a75f374_hoisted_38 = {
  key: 2,
  class: "fwde-filters__limit"
};
function FilterEditorvue_type_template_id_3a75f374_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_SegmentedSwitch = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SegmentedSwitch");
  const _component_SearchableList = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SearchableList");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", FilterEditorvue_type_template_id_3a75f374_hoisted_1, [_ctx.grouped ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_SegmentedSwitch, {
    key: 0,
    class: "fwde-filters__groups-match",
    options: _ctx.groupsMatchOptions,
    "model-value": _ctx.outer,
    label: _ctx.translate('FeinwerkDataExploration_FilterGroupsMatch'),
    "onUpdate:modelValue": _ctx.setOuter
  }, null, 8, ["options", "model-value", "label", "onUpdate:modelValue"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.groups, group => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveDynamicComponent"])(_ctx.grouped ? 'fieldset' : 'div'), {
      key: group.index,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(_ctx.grouped ? 'fwde-filters__group' : 'fwde-filters__list')
    }, {
      default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [_ctx.grouped ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("legend", FilterEditorvue_type_template_id_3a75f374_hoisted_2, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FilterGroup', group.number)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), group.rows.length > 1 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_SegmentedSwitch, {
        key: 1,
        class: "fwde-filters__match",
        options: _ctx.matchOptions,
        "model-value": _ctx.groupSwitches[group.index] || 'all',
        label: _ctx.translate('FeinwerkDataExploration_FilterMatch'),
        "onUpdate:modelValue": $event => _ctx.setGroupMatch(group.index, $event)
      }, null, 8, ["options", "model-value", "label", "onUpdate:modelValue"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(group.rows, ({
        row,
        index
      }) => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
          key: row.id,
          class: "fwde-filters__row"
        }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("label", FilterEditorvue_type_template_id_3a75f374_hoisted_3, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", FilterEditorvue_type_template_id_3a75f374_hoisted_4, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FilterColumn')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("select", {
          class: "browser-default fwde-select",
          value: row.target,
          onChange: $event => _ctx.setTarget(index, $event)
        }, [_ctx.targetGroups.length === 1 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
          key: 0
        }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.targetGroups[0].targets, target => {
          return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("option", {
            key: target.key,
            value: target.key
          }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(target.label), 9, FilterEditorvue_type_template_id_3a75f374_hoisted_6);
        }), 128)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
          key: 1
        }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.targetGroups, targetGroup => {
          return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("optgroup", {
            key: targetGroup.group,
            label: targetGroup.title
          }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(targetGroup.targets, target => {
            return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("option", {
              key: target.key,
              value: target.key
            }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(target.label), 9, FilterEditorvue_type_template_id_3a75f374_hoisted_8);
          }), 128))], 8, FilterEditorvue_type_template_id_3a75f374_hoisted_7);
        }), 128))], 40, FilterEditorvue_type_template_id_3a75f374_hoisted_5)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("label", FilterEditorvue_type_template_id_3a75f374_hoisted_9, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", FilterEditorvue_type_template_id_3a75f374_hoisted_10, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FilterCondition')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("select", {
          class: "browser-default fwde-select",
          value: row.operator,
          onChange: $event => _ctx.setOperator(index, $event)
        }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.operatorsOf(row), operator => {
          return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("option", {
            key: operator,
            value: operator
          }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.OPERATOR_KEYS[operator])), 9, FilterEditorvue_type_template_id_3a75f374_hoisted_12);
        }), 128))], 40, FilterEditorvue_type_template_id_3a75f374_hoisted_11)]), _ctx.isCoded(row) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", FilterEditorvue_type_template_id_3a75f374_hoisted_13, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
          id: `fwde-filter-value-${row.id}`,
          class: "fwde-field__label"
        }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FilterValue')), 9, FilterEditorvue_type_template_id_3a75f374_hoisted_14), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
          id: `fwde-filter-values-${row.id}`,
          type: "button",
          class: "fwde-picker__current fwde-filters__values",
          "aria-expanded": _ctx.openValues === row.id ? 'true' : 'false',
          "aria-labelledby": `fwde-filter-value-${row.id} fwde-filter-values-${row.id}`,
          "aria-describedby": _ctx.describedBy(row),
          onClick: $event => _ctx.openValues === row.id ? _ctx.openValues = 0 : _ctx.openList(row)
        }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.codeText(row)), 1), FilterEditorvue_type_template_id_3a75f374_hoisted_16], 8, FilterEditorvue_type_template_id_3a75f374_hoisted_15)])) : !_ctx.VALUELESS_OPERATORS.includes(row.operator) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("label", FilterEditorvue_type_template_id_3a75f374_hoisted_17, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", FilterEditorvue_type_template_id_3a75f374_hoisted_18, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FilterValue')) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.unitSuffix(row.target)), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("input", {
          class: "browser-default fwde-input",
          type: _ctx.isNumberTarget(row.target) ? 'number' : 'text',
          step: _ctx.isNumberTarget(row.target) ? 'any' : undefined,
          maxlength: row.operator === 'matches' ? _ctx.MAX_PATTERN : _ctx.MAX_FILTER_TEXT,
          value: row.value,
          "aria-invalid": row.problem ? 'true' : undefined,
          "aria-describedby": _ctx.describedBy(row),
          list: _ctx.listId(row),
          autocomplete: "off",
          onInput: $event => _ctx.setValue(index, $event),
          onFocus: $event => _ctx.suggest(row)
        }, null, 40, FilterEditorvue_type_template_id_3a75f374_hoisted_19), _ctx.listId(row) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("datalist", {
          key: 0,
          id: _ctx.listId(row)
        }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.suggestions[row.id], suggestion => {
          return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("option", {
            key: suggestion,
            value: suggestion
          }, null, 8, FilterEditorvue_type_template_id_3a75f374_hoisted_21);
        }), 128))], 8, FilterEditorvue_type_template_id_3a75f374_hoisted_20)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.isCoded(row) && _ctx.openValues === row.id && !_ctx.valuesAwaited ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
          key: 2,
          ref_for: true,
          ref: "valueList",
          class: "fwde-picker__panel fwde-filters__valuelist",
          role: "group",
          "aria-labelledby": `fwde-filter-value-${row.id}`,
          onMouseenter: _cache[0] || (_cache[0] = $event => _ctx.valuesTouched = true),
          onFocusin: _cache[1] || (_cache[1] = $event => _ctx.valuesTouched = true)
        }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_SearchableList, {
          items: _ctx.values,
          selected: _ctx.splitCodes(row.value),
          multiple: true,
          searchable: _ctx.values.length > _ctx.SHORT_LIST,
          "search-groups": false,
          "search-label": _ctx.translate('FeinwerkDataExploration_SearchValues'),
          onToggle: $event => _ctx.toggleValue(index, $event),
          onClose: _ctx.closeList
        }, null, 8, ["items", "selected", "searchable", "search-label", "onToggle", "onClose"]), _ctx.hasUnknownRow(row.target, _ctx.state) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", FilterEditorvue_type_template_id_3a75f374_hoisted_23, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FilterUnknownHelp', _ctx.translate(_ctx.OPERATOR_KEYS.empty))), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 40, FilterEditorvue_type_template_id_3a75f374_hoisted_22)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), row.problem ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", {
          key: 3,
          id: `fwde-filter-error-${row.id}`,
          class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(['fwde-filters__error', {
            'fwde-filters__error--value': row.problem !== _ctx.HIDDEN_WITH_NUMBER
          }])
        }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.problemText(row)), 11, FilterEditorvue_type_template_id_3a75f374_hoisted_24)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), row.operator === 'matches' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", {
          key: 4,
          id: `fwde-filter-help-${row.id}`,
          class: "fwde-filters__help"
        }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FilterPatternHelp')), 9, FilterEditorvue_type_template_id_3a75f374_hoisted_25)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.VALUELESS_OPERATORS.includes(row.operator) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", FilterEditorvue_type_template_id_3a75f374_hoisted_26, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FilterEmptyHelp')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
          type: "button",
          class: "fwde-icon-button fwde-filters__remove",
          title: _ctx.translate('FeinwerkDataExploration_RemoveFilter'),
          onClick: $event => _ctx.remove(index)
        }, [FilterEditorvue_type_template_id_3a75f374_hoisted_28, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", FilterEditorvue_type_template_id_3a75f374_hoisted_29, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_RemoveFilter')), 1)], 8, FilterEditorvue_type_template_id_3a75f374_hoisted_27)]);
      }), 128)), _ctx.grouped ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
        key: 2,
        type: "button",
        class: "fwde-button fwde-filters__add",
        disabled: _ctx.atConditionLimit,
        title: _ctx.atConditionLimit ? _ctx.conditionLimitText : undefined,
        onClick: $event => _ctx.add(group.index, true)
      }, [FilterEditorvue_type_template_id_3a75f374_hoisted_31, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FilterAddCondition')), 1)], 8, FilterEditorvue_type_template_id_3a75f374_hoisted_30)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]),
      _: 2
    }, 1032, ["class"]);
  }), 128)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", FilterEditorvue_type_template_id_3a75f374_hoisted_32, [!_ctx.grouped ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 0,
    type: "button",
    class: "fwde-button fwde-filters__add",
    disabled: _ctx.atConditionLimit,
    title: _ctx.atConditionLimit ? _ctx.conditionLimitText : undefined,
    onClick: _cache[2] || (_cache[2] = $event => _ctx.add(_ctx.groups.length ? _ctx.groups[0].index : 0, true))
  }, [FilterEditorvue_type_template_id_3a75f374_hoisted_34, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_AddFilter')), 1)], 8, FilterEditorvue_type_template_id_3a75f374_hoisted_33)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwde-button fwde-filters__add-group",
    disabled: _ctx.atGroupLimit,
    title: _ctx.atGroupLimit ? _ctx.groupLimitText : undefined,
    onClick: _cache[3] || (_cache[3] = (...args) => _ctx.addGroup && _ctx.addGroup(...args))
  }, [FilterEditorvue_type_template_id_3a75f374_hoisted_36, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FilterAddGroup')), 1)], 8, FilterEditorvue_type_template_id_3a75f374_hoisted_35), _ctx.rows.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", FilterEditorvue_type_template_id_3a75f374_hoisted_37, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.countText), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.atGroupLimit ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", FilterEditorvue_type_template_id_3a75f374_hoisted_38, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.groupLimitText), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FilterEditor.vue?vue&type=template&id=3a75f374

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/SegmentedSwitch.vue?vue&type=template&id=654713c4

const SegmentedSwitchvue_type_template_id_654713c4_hoisted_1 = ["aria-label"];
const SegmentedSwitchvue_type_template_id_654713c4_hoisted_2 = ["aria-checked", "tabindex", "disabled", "title", "onClick"];
function SegmentedSwitchvue_type_template_id_654713c4_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    class: "fwde-segmented",
    role: "radiogroup",
    tabindex: "-1",
    "aria-label": _ctx.label,
    onKeydown: _cache[0] || (_cache[0] = (...args) => _ctx.onKey && _ctx.onKey(...args))
  }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.options, (option, i) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: option.value,
      type: "button",
      role: "radio",
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwde-segmented__option", {
        'fwde-segmented__option--active': option.value === _ctx.modelValue,
        'fwde-segmented__option--disabled': !!option.disabled
      }]),
      "aria-checked": option.value === _ctx.modelValue ? 'true' : 'false',
      tabindex: i === _ctx.activeIndex ? 0 : -1,
      disabled: !!option.disabled,
      title: option.title || option.label,
      onClick: $event => _ctx.choose(i)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(option.label), 11, SegmentedSwitchvue_type_template_id_654713c4_hoisted_2);
  }), 128))], 40, SegmentedSwitchvue_type_template_id_654713c4_hoisted_1);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SegmentedSwitch.vue?vue&type=template&id=654713c4

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/SegmentedSwitch.vue?vue&type=script&lang=ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/**
 * A radio group, the chosen option filled. Tab reaches the chosen option; the arrow keys (around
 * the ends), Home and End choose another one that is not disabled.
 */
/* harmony default export */ var SegmentedSwitchvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    options: {
      type: Array,
      required: true
    },
    modelValue: {
      type: String,
      required: true
    },
    label: {
      type: String,
      required: true
    }
  },
  emits: ['update:modelValue'],
  computed: {
    /** the chosen option, else the first that can be chosen (so Tab still reaches the group) */
    activeIndex() {
      const chosen = this.options.findIndex(o => o.value === this.modelValue);
      if (chosen >= 0) {
        return chosen;
      }
      return Math.max(0, this.options.findIndex(o => !o.disabled));
    }
  },
  methods: {
    choose(index) {
      const option = this.options[index];
      // the chosen one again is no change (an arrow key with every other option disabled)
      if (option && !option.disabled && option.value !== this.modelValue) {
        this.$emit('update:modelValue', option.value);
      }
    },
    /** the next option to choose from index in direction step (1 or -1), around the ends */
    nextEnabled(index, step) {
      const count = this.options.length;
      for (let n = 1; n <= count; n += 1) {
        const i = (index + step * n + count * n) % count;
        if (!this.options[i].disabled) {
          return i;
        }
      }
      return index;
    },
    onKey(event) {
      const forward = this.nextEnabled(this.activeIndex, 1);
      const back = this.nextEnabled(this.activeIndex, -1);
      const moves = {
        ArrowRight: forward,
        ArrowDown: forward,
        ArrowLeft: back,
        ArrowUp: back,
        Home: this.nextEnabled(this.options.length - 1, 1),
        End: this.nextEnabled(0, -1)
      };
      const next = moves[event.key];
      if (next === undefined) {
        return;
      }
      event.preventDefault();
      this.choose(next);
      // from the DOM: Vue does not promise the order of refs collected in a v-for
      const group = event.currentTarget;
      const option = group ? group.querySelectorAll('button')[next] : undefined;
      if (option) {
        option.focus();
      }
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SegmentedSwitch.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SegmentedSwitch.vue



SegmentedSwitchvue_type_script_lang_ts.render = SegmentedSwitchvue_type_template_id_654713c4_render

/* harmony default export */ var SegmentedSwitch = (SegmentedSwitchvue_type_script_lang_ts);
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/filterSummary.ts





/** the condition's text per operator (the filter editor's choices and the summary) */
const OPERATOR_KEYS = {
  contains: 'FeinwerkDataExploration_OperatorContains',
  equals: 'FeinwerkDataExploration_OperatorEquals',
  notContains: 'FeinwerkDataExploration_OperatorNotContains',
  notEquals: 'FeinwerkDataExploration_OperatorNotEquals',
  startsWith: 'FeinwerkDataExploration_OperatorStartsWith',
  endsWith: 'FeinwerkDataExploration_OperatorEndsWith',
  notStartsWith: 'FeinwerkDataExploration_OperatorNotStartsWith',
  notEndsWith: 'FeinwerkDataExploration_OperatorNotEndsWith',
  matches: 'FeinwerkDataExploration_OperatorMatches',
  empty: 'FeinwerkDataExploration_OperatorEmpty',
  notEmpty: 'FeinwerkDataExploration_OperatorNotEmpty',
  gt: 'FeinwerkDataExploration_OperatorGt',
  gte: 'FeinwerkDataExploration_OperatorGte',
  lt: 'FeinwerkDataExploration_OperatorLt',
  lte: 'FeinwerkDataExploration_OperatorLte',
  in: 'FeinwerkDataExploration_OperatorIn',
  notIn: 'FeinwerkDataExploration_OperatorNotIn'
};
/** the codes a summary line names before "and N more" */
const CODES_NAMED = 5;
/** The first five names and how many more; a short list in full. */
function namesInShort(names, translate) {
  return names.length > CODES_NAMED ? translate('FeinwerkDataExploration_FilterCodesMore', names.slice(0, CODES_NAMED).join(', '), String(names.length - CODES_NAMED)) : names.join(', ');
}
/** Every value of a column's dimension by its code; null where the plugin does not know them all */
function codesOf(target, state, catalog) {
  var _catalog$dimensions$f;
  const id = filterDimension(target, state.dimensions);
  const codes = (_catalog$dimensions$f = catalog.dimensions.find(d => d.id === id)) === null || _catalog$dimensions$f === void 0 ? void 0 : _catalog$dimensions$f.codes;
  return codes && Object.keys(codes).length ? codes : null;
}
function splitCodes(value) {
  return value.split(',').filter(code => code !== '');
}
/** weekdays, hours, channels: codes with an order of their own; the others go by name */
function isNumbered(codes) {
  return codes.every(code => /^\d+$/.test(code));
}
/**
 * Matomo calls a code without a name "Unknown", like a row without a value: the code tells them
 * apart.
 */
function codeName(codes, code, unknownName) {
  return codes[code] === unknownName ? `${unknownName} (${code})` : codes[code] || code;
}
/**
 * The labels of a condition stored as codes, in the viewer's language (the catalog's codes of its
 * dimension) and in the order of the list they are ticked in; a code the catalog does not name
 * shows as itself.
 */
function codeLabels(filter, state, catalog, unknownName) {
  const codes = codesOf(filter.target, state, catalog) || {};
  const chosen = splitCodes(filter.value);
  const labels = chosen.map(code => codeName(codes, code, unknownName));
  return isNumbered(chosen) ? labels : labels.sort((a, b) => a.localeCompare(b));
}
/** dimensions where a row can have no value: the table calls it "Unknown" */
const OFTEN_EMPTY = ['country', 'continent', 'deviceType'];
function hasUnknownRow(target, state) {
  return OFTEN_EMPTY.includes(filterDimension(target, state.dimensions));
}
/**
 * The dimension whose list starts with the values of the period: of Matomo's 250 countries a
 * website sees a few.
 */
const VISITED_FIRST = 'country';
/**
 * The values to tick for a condition on codes: numbered ones in their own order, the others by
 * name, in a long list the ticked ones first, then the most visited ones of the period (their
 * labels, in the order given). Codes without a name (Matomo calls them "Unknown", like a row
 * without a value, which they are not) are left out unless ticked. A chosen code the dimension
 * does not have stands at the end, so it can be taken out.
 */
function codeChoices(filter, state, catalog, unknownName, visited = []) {
  const codes = codesOf(filter.target, state, catalog) || {};
  const ticked = splitCodes(filter.value);
  const nameless = key => codes[key] === unknownName;
  const choices = Object.keys(codes).filter(key => !nameless(key) || ticked.includes(key)).map(key => ({
    key,
    label: codeName(codes, key, unknownName),
    part: 'other'
  }));
  if (!isNumbered(Object.keys(codes))) {
    choices.sort((a, b) => a.label.localeCompare(b.label));
  }
  if (choices.length > SHORT_LIST) {
    const order = choice => {
      if (choice.part === 'visited') {
        return visited.indexOf(choice.label);
      }
      return choice.part === 'ticked' ? -1 : visited.length;
    };
    choices.forEach(choice => {
      if (ticked.includes(choice.key)) {
        choice.part = 'ticked';
      } else if (visited.includes(choice.label)) {
        choice.part = 'visited';
      }
    });
    choices.sort((a, b) => order(a) - order(b));
  }
  const unknown = ticked.filter(code => !codes[code]);
  return choices.concat(unknown.map(code => ({
    key: code,
    label: code,
    part: 'other'
  })));
}
/** The code of the value to tick that has the typed name, whatever its case; '' without one. */
function codeOfName(filter, state, catalog, unknownName) {
  var _choices$find;
  const name = filter.value.trim().toLowerCase();
  const choices = codeChoices({
    target: filter.target,
    value: ''
  }, state, catalog, unknownName);
  return ((_choices$find = choices.find(choice => choice.label.toLowerCase() === name)) === null || _choices$find === void 0 ? void 0 : _choices$find.key) || '';
}
/**
 * The name of the one value a condition has ticked; '' with several, or for a code without a name
 * of its own: no row of the table is called that.
 */
function nameOfCode(filter, state, catalog, unknownName) {
  const ticked = splitCodes(filter.value);
  const name = (codesOf(filter.target, state, catalog) || {})[ticked[0]];
  return ticked.length === 1 && name && name !== unknownName ? name : '';
}
/** The codes with one ticked or taken out, in the order of the dimension's own list. */
function toggledCodes(value, code, domain) {
  const chosen = splitCodes(value);
  const next = chosen.includes(code) ? chosen.filter(c => c !== code) : chosen.concat([code]);
  return domain.filter(c => next.includes(c)).join(',');
}
/**
 * The columns a filter can test, by the names the table shows: the dimensions ("label",
 * "secondary_label", ...), then the metrics (next to an action dimension by their "with this
 * action" name).
 */
function filterTargets(state, catalog, actionScope) {
  const name = id => {
    var _catalog$dimensions$f2;
    return ((_catalog$dimensions$f2 = catalog.dimensions.find(d => d.id === id)) === null || _catalog$dimensions$f2 === void 0 ? void 0 : _catalog$dimensions$f2.name) || id;
  };
  const targets = state.dimensions.map((id, i) => ({
    key: LABEL_COLUMNS[i],
    label: name(id)
  }));
  state.metrics.forEach(id => {
    const metric = catalog.metrics.find(m => m.id === id);
    const label = metric && actionScope && metric.nameInActionScope ? metric.nameInActionScope : (metric === null || metric === void 0 ? void 0 : metric.name) || id;
    targets.push({
      key: id,
      label
    });
  });
  return targets;
}
/**
 * The filter editor's list: the table's own columns, and where conditions on other dimensions work
 * (`hidden`) those too, by the headings of the dimension lists. Without them one group without a
 * name; a condition that is there already keeps its dimension in the list.
 *
 * @return group: '' (no headings), 'shown' (the table's columns) or a dimension group (GROUP_KEYS)
 */
function filterTargetGroups(state, catalog, actionScope, hidden) {
  const shown = filterTargets(state, catalog, actionScope);
  const used = state.filters.map(filter => filter.target);
  const groups = [];
  catalog.dimensions.filter(d => !state.dimensions.includes(d.id) && (hidden || used.includes(d.id))).forEach(d => {
    let entry = groups.find(group => group.group === d.group);
    if (!entry) {
      entry = {
        group: d.group,
        targets: []
      };
      groups.push(entry);
    }
    entry.targets.push({
      key: d.id,
      label: d.name
    });
  });
  return groups.length ? [{
    group: 'shown',
    targets: shown
  }, ...groups] : [{
    group: '',
    targets: shown
  }];
}
/**
 * One line per applied filter for the left column: column, condition and value, a text
 * in the quotation marks of the user's language, a rate with "%" and the visit duration with
 * "s" as they are entered.
 */
function filterSummary(state, catalog, actionScope, translate, language = 'en') {
  const labels = Object.fromEntries([
  // a dimension the table does not show is named by its id
  ...catalog.dimensions.map(d => ({
    key: d.id,
    label: d.name
  })), ...filterTargets(state, catalog, actionScope)].map(t => [t.key, t.label]));
  return state.filters.map(filter => {
    const named = filter.operator === 'in' || filter.operator === 'notIn' ? codeLabels(filter, state, catalog, translate('General_Unknown')).map(label => quoteText(label, language)) : [];
    // one code reads as the condition it came from ("is", "is not")
    const single = named.length === 1 && {
      in: 'equals',
      notIn: 'notEquals'
    }[filter.operator];
    const condition = translate(OPERATOR_KEYS[single || filter.operator] || filter.operator);
    if (filter.operator === 'empty' || filter.operator === 'notEmpty') {
      return `${labels[filter.target] || filter.target} ${condition}`;
    }
    if (filter.operator === 'in' || filter.operator === 'notIn') {
      const shown = namesInShort(named, translate);
      return `${labels[filter.target] || filter.target} ${condition} ${shown}`;
    }
    const isMetric = state.metrics.includes(filter.target);
    let value = isMetric ? String(filter.value) : quoteText(filter.value, language);
    if (isRate(filter.target)) {
      value += ' %';
    } else if (isSeconds(filter.target)) {
      value += ' s';
    }
    return `${labels[filter.target] || filter.target} ${condition} ${value}`;
  });
}
/**
 * The applied filters for the left column: one group reads as before
 * (a line per condition, "Match any" below from two on); from two groups on one line per group,
 * its conditions joined by "and" or "or", and a line "and" / "or" between the groups.
 */
function filterSummaryLines(state, catalog, actionScope, translate, language = 'en') {
  const texts = filterSummary(state, catalog, actionScope, translate, language);
  const groups = groupsOf(state.filters, state.groupMatch);
  const join = match => translate(match === 'any' ? 'FeinwerkDataExploration_FilterJoinOr' : 'FeinwerkDataExploration_FilterJoinAnd');
  if (groups.length < 2) {
    const lines = texts.map(text => ({
      text,
      join: false
    }));
    if (groups.length === 1 && groups[0].match === 'any' && texts.length > 1) {
      lines.push({
        text: translate('FeinwerkDataExploration_FilterMatchAny'),
        join: true
      });
    }
    return lines;
  }
  const lines = [];
  groups.forEach((group, i) => {
    if (i > 0) {
      lines.push({
        text: join(state.match),
        join: true
      });
    }
    const conditionTexts = group.filters.map(filter => texts[state.filters.indexOf(filter)]);
    lines.push({
      text: conditionTexts.join(` ${join(group.match)} `),
      join: false
    });
  });
  return lines;
}
/**
 * The chip in the result header that says the table is filtered ("2 filters",
 * every summary line in its title), for narrow screens, where the setup with
 * the summary starts closed; null without filters.
 */
function filterChip(state, catalog, actionScope, translate, language = 'en') {
  const count = filterSummary(state, catalog, actionScope, translate, language).length;
  if (!count) {
    return null;
  }
  return {
    text: count === 1 ? translate('FeinwerkDataExploration_FilterChipOne') : translate('FeinwerkDataExploration_FilterChipMany', String(count)),
    title: filterSummaryLines(state, catalog, actionScope, translate, language).map(line => line.text).join('\n')
  };
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/suggestions.ts
function _defineProperty(obj, key, value) { if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/**
 * Suggestions for a filter's value where they help, from Matomo's reports: the server asks the
 * dimension's archived Matomo
 * report (FeinwerkDataExploration.getFilterSuggestions), never the raw data. Here: after a typing
 * pause, from two characters on (the fixed lists from the first, also for an empty field), one
 * request at a time (an outdated one is cancelled), each answer cached for the page. A failing
 * request suggests nothing; the field works as before. In its own module: it needs CoreHome's
 * AjaxHelper only (Matomo 5's spec runner knows no more of CoreHome).
 */
/** the dimensions whose every value the plugin knows (LabelFilterResolver::STATIC_DOMAINS) */
const FIXED_DIMENSIONS = ['weekday', 'hour', 'visitorType', 'visitConverted', 'channelType'];
/** characters typed before a dimension with a Matomo report is asked */
const MIN_CHARS = 2;
/** the typing pause in milliseconds */
const DELAY = 250;
/** the conditions that compare a text: "matches" takes a pattern, "is (not) empty" no value */
const SUGGESTING = ['contains', 'notContains', 'equals', 'notEquals', 'startsWith', 'notStartsWith', 'endsWith', 'notEndsWith'];
function suggestsFor(operator) {
  return SUGGESTING.includes(operator);
}
function loadSuggestions(dimension, text, abort) {
  return external_CoreHome_["AjaxHelper"].fetch({
    method: 'FeinwerkDataExploration.getFilterSuggestions',
    dimension,
    text
  }, {
    createErrorNotification: false,
    abortController: abort
  });
}
function cacheKey(dimension, typed) {
  return `${dimension}\u0001${typed.toLowerCase()}`;
}
class SuggestionSource {
  constructor(load = loadSuggestions, delay = DELAY) {
    _defineProperty(this, "cache", new Map());
    _defineProperty(this, "timer", 0);
    _defineProperty(this, "pending", null);
    /** the request of an open list, which the text fields beside it leave alone */
    _defineProperty(this, "listed", null);
    _defineProperty(this, "load", void 0);
    _defineProperty(this, "delay", void 0);
    this.load = load;
    this.delay = delay;
  }
  /**
   * stops a waiting or running request for a typed text: its answer never comes (another column,
   * condition)
   */
  cancel() {
    window.clearTimeout(this.timer);
    if (this.pending) {
      this.pending.abort();
      this.pending = null;
    }
  }
  /** nobody waits for any answer any more */
  stop() {
    this.cancel();
    if (this.listed) {
      this.listed.abort();
      this.listed = null;
    }
  }
  /** answers with the suggestions for the typed text: from the cache at once, else after a pause */
  ask(dimension, text, answer) {
    const typed = text.trim();
    this.cancel();
    if (!FIXED_DIMENSIONS.includes(dimension) && typed.length < MIN_CHARS) {
      answer([]);
      return;
    }
    const cached = this.cache.get(cacheKey(dimension, typed));
    if (cached) {
      answer(cached);
      return;
    }
    this.timer = window.setTimeout(() => {
      this.pending = new AbortController();
      this.request(dimension, typed, this.pending, answer);
    }, this.delay);
  }
  /**
   * Answers with a dimension's most visited values in the period, most visited first: without a
   * typed text and at once, for a list that starts with them. A list asked for before gets no
   * answer any more.
   */
  mostVisited(dimension, answer) {
    if (this.listed) {
      this.listed.abort();
      this.listed = null;
    }
    const cached = this.cache.get(cacheKey(dimension, ''));
    if (cached) {
      answer(cached);
      return;
    }
    this.listed = new AbortController();
    this.request(dimension, '', this.listed, answer);
  }
  request(dimension, typed, abort, answer) {
    let request;
    try {
      request = this.load(dimension, typed, abort);
    } catch (e) {
      // a loader that throws at once counts as a failed request
      request = Promise.reject(e);
    }
    request.then(values => {
      if (abort.signal.aborted) {
        return;
      }
      const list = Array.isArray(values) ? values.map(String) : [];
      this.cache.set(cacheKey(dimension, typed), list);
      answer(list);
    }).catch(() => {
      if (!abort.signal.aborted) {
        answer([]);
      }
    });
  }
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/FilterEditor.vue?vue&type=script&lang=ts











const DEBOUNCE_MS = 600;
/** how long an open list waits for the values it starts with */
const LIST_WAIT = 500;
/** the conditions that compare a value's whole name */
const NAME_OPERATORS = ['equals', 'notEquals'];
/** a condition on a dimension the table does not show, as the alternative to a number */
const HIDDEN_WITH_NUMBER = 'FeinwerkDataExploration_FilterHiddenWithNumber';
let lastRowId = 0;
function nextRowId() {
  lastRowId += 1;
  return lastRowId;
}
/* harmony default export */ var FilterEditorvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    SearchableList: SearchableList,
    SegmentedSwitch: SegmentedSwitch
  },
  props: {
    catalog: {
      type: Object,
      required: true
    },
    state: {
      type: Object,
      required: true
    },
    actionScope: {
      type: Boolean,
      required: true
    },
    /** without filters, start with one empty row to fill (the filter panel) */
    startWithRow: {
      type: Boolean,
      default: false
    },
    /** how much the setup offers (more with fast data) */
    limits: {
      type: Object,
      default: () => LIVE_LIMITS
    }
  },
  emits: ['change', 'match', 'groupMatch'],
  data() {
    return {
      rows: [],
      /** each group's switch, by group index */
      groupSwitches: [],
      /** the switch between the groups */
      outer: 'all',
      timer: 0,
      /** the row whose list of values is open, by its id (0 = none) */
      openValues: 0,
      /** its values, in an order that stays while the list is open */
      values: [],
      /** a value was ticked, the pointer or the focus is in the list: its order stays as it is */
      valuesTouched: false,
      /** the open list waits for the values it starts with */
      valuesAwaited: false,
      listTimer: 0,
      SHORT_LIST: SHORT_LIST,
      HIDDEN_WITH_NUMBER,
      OPERATOR_KEYS: OPERATOR_KEYS,
      VALUELESS_OPERATORS: VALUELESS_OPERATORS,
      /** suggestions for each row's value, by row id */
      suggestions: {},
      source: null,
      MAX_FILTER_TEXT: MAX_FILTER_TEXT,
      MAX_PATTERN: MAX_PATTERN
    };
  },
  created() {
    this.source = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["markRaw"])(new SuggestionSource());
    this.rows = this.state.filters.map(f => Object.assign(Object.assign({}, f), {}, {
      id: nextRowId(),
      touched: true,
      problem: ''
    }));
    this.groupSwitches = (this.state.groupMatch || []).slice();
    this.outer = this.state.match;
    if (this.startWithRow && !this.rows.length) {
      this.add(0);
    }
  },
  beforeUnmount() {
    window.clearTimeout(this.timer);
    window.clearTimeout(this.listTimer);
    // a value typed just before the panel closed asks nothing any more
    if (this.source) {
      this.source.stop();
    }
  },
  computed: {
    matchOptions() {
      return [{
        value: 'all',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_FilterMatchAll')
      }, {
        value: 'any',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_FilterMatchAny')
      }];
    },
    groupsMatchOptions() {
      return [{
        value: 'all',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_FilterGroupsMatchAll')
      }, {
        value: 'any',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_FilterGroupsMatchAny')
      }];
    },
    /**
     * the columns to choose from: the table's own, with fast data every other dimension too, under
     * the headings of the dimension lists
     */
    targetGroups() {
      return filterTargetGroups(this.state, this.catalog, this.actionScope, this.limits.hidden).map(entry => Object.assign(Object.assign({}, entry), {}, {
        title: this.groupTitle(entry.group)
      }));
    },
    /** every dimension: a condition may be about one the table does not show */
    dimensionIds() {
      return this.catalog.dimensions.map(d => d.id);
    },
    /** the groups in order, each with its rows and their index in this.rows */
    groups() {
      // no array spread in .vue files: Matomo 5's Jest compiles them with an old tslib
      const indexes = Array.from(new Set(this.rows.map(row => row.group))).sort((a, b) => a - b);
      return indexes.map((group, i) => ({
        index: group,
        number: i + 1,
        rows: this.rows.map((row, index) => ({
          row,
          index
        })).filter(entry => entry.row.group === group)
      }));
    },
    grouped() {
      return this.groups.length > 1;
    },
    atConditionLimit() {
      return this.rows.length >= this.limits.filters;
    },
    atGroupLimit() {
      return this.groups.length >= MAX_GROUPS || this.atConditionLimit;
    },
    countText() {
      return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_FilterConditionCount', this.rows.length, this.limits.filters);
    },
    conditionLimitText() {
      return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_FilterLimitConditions', this.limits.filters);
    },
    groupLimitText() {
      return this.groups.length >= MAX_GROUPS ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_FilterLimitGroups', MAX_GROUPS) : this.conditionLimitText;
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    groupTitle(group) {
      if (group === 'shown') {
        return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_FilterGroupShown');
      }
      return GROUP_KEYS[group] ? Object(external_CoreHome_["translate"])(GROUP_KEYS[group]) : group;
    },
    isNumberTarget(target) {
      return this.state.metrics.includes(target);
    },
    /** Rates are entered in percent like the table shows them, the visit duration in seconds. */
    unitSuffix(target) {
      if (isRate(target)) {
        return ` (${Object(external_CoreHome_["translate"])('FeinwerkDataExploration_UnitPercent')})`;
      }
      if (isSeconds(target)) {
        return ` (${Object(external_CoreHome_["translate"])('FeinwerkDataExploration_UnitSeconds')})`;
      }
      return '';
    },
    /** a column's conditions, the one a new row starts with first */
    operatorsFor(target) {
      if (this.isNumberTarget(target)) {
        return NUMBER_OPERATORS;
      }
      return codesOf(target, this.state, this.catalog) ? CODE_OPERATORS.concat(TEXT_OPERATORS) : TEXT_OPERATORS;
    },
    /** a row's choices: a condition of a link its column does not have stays until it is changed */
    operatorsOf(row) {
      const choices = this.operatorsFor(row.target);
      return choices.includes(row.operator) ? choices : [row.operator].concat(choices);
    },
    isCoded(row) {
      return CODE_OPERATORS.includes(row.operator);
    },
    splitCodes: splitCodes,
    hasUnknownRow: hasUnknownRow,
    /** the ticked values in the viewer's language */
    codeText(row) {
      const names = codeLabels(row, this.state, this.catalog, Object(external_CoreHome_["translate"])('General_Unknown'));
      return names.length ? namesInShort(names, external_CoreHome_["translate"]) : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_FilterChooseValues');
    },
    /** the row's values to tick, the only list open then */
    openList(row) {
      window.clearTimeout(this.listTimer);
      this.values = this.choicesOf(row, []);
      this.valuesTouched = false;
      this.openValues = row.id;
      const dimension = filterDimension(row.target, this.state.dimensions);
      if (dimension !== VISITED_FIRST || !this.source) {
        this.showValues();
        return;
      }
      // the list comes with the values it starts with, or without them when they take too long
      this.valuesAwaited = true;
      this.source.mostVisited(dimension, visited => this.startWith(row, dimension, visited));
      if (this.valuesAwaited) {
        this.listTimer = window.setTimeout(() => this.showValues(), LIST_WAIT);
      }
    },
    /** the open list on the page, and into view */
    showValues() {
      window.clearTimeout(this.listTimer);
      this.valuesAwaited = false;
      // one at a time, so the ref of the rows' loop has one entry
      this.$nextTick(() => showList(this.openListElement()));
    },
    /** the open list starts with the values of the period, unless the user is at work in it */
    startWith(row, dimension, visited) {
      var _this$openListElement;
      if (this.openValues !== row.id || filterDimension(row.target, this.state.dimensions) !== dimension) {
        return;
      }
      if (this.valuesAwaited) {
        this.values = this.choicesOf(row, visited);
        this.showValues();
        return;
      }
      const scrolled = (_this$openListElement = this.openListElement()) === null || _this$openListElement === void 0 || (_this$openListElement = _this$openListElement.querySelector('.fwde-list__groups')) === null || _this$openListElement === void 0 ? void 0 : _this$openListElement.scrollTop;
      if (!this.valuesTouched && !scrolled && visited.length) {
        this.values = this.choicesOf(row, visited);
      }
    },
    choicesOf(row, visited) {
      const choices = codeChoices(row, this.state, this.catalog, Object(external_CoreHome_["translate"])('General_Unknown'), visited);
      const inParts = choices.some(choice => choice.part === 'visited');
      const names = {
        ticked: '',
        visited: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_FilterCountriesOfPeriod'),
        other: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_FilterCountriesOther')
      };
      return choices.map(({
        key,
        label,
        part
      }) => ({
        key,
        label,
        group: inParts ? names[part] : '',
        reason: null
      }));
    },
    openListElement() {
      var _this$$refs$valueList;
      return (_this$$refs$valueList = this.$refs.valueList) === null || _this$$refs$valueList === void 0 ? void 0 : _this$$refs$valueList[0];
    },
    toggleValue(index, code) {
      const row = this.rows[index];
      const domain = Object.keys(codesOf(row.target, this.state, this.catalog) || {});
      const unknown = this.values.map(item => item.key).filter(key => !domain.includes(key));
      row.value = toggledCodes(row.value, code, domain.concat(unknown));
      this.valuesTouched = true;
      row.touched = true;
      row.problem = '';
      this.emitNow();
    },
    /**
     * Closes the open list of values, the focus back on its button; false when none is open. The
     * panel asks for it on Escape: only after that the key closes the panel with its draft.
     */
    closeList() {
      const id = this.openValues;
      this.openValues = 0;
      if (id) {
        this.$nextTick(() => {
          const button = document.getElementById(`fwde-filter-values-${id}`);
          if (button) {
            button.focus();
          }
        });
      }
      return id !== 0;
    },
    problemText(row) {
      if (row.problem === HIDDEN_WITH_NUMBER) {
        // the switch that makes it an alternative: the one between the groups, or its group's own
        const between = this.outer === 'any' && this.groups.length > 1;
        const options = between ? this.groupsMatchOptions : this.matchOptions;
        return Object(external_CoreHome_["translate"])(row.problem, this.targetLabel(row.target), options[0].label);
      }
      return row.problem === 'FeinwerkDataExploration_FilterPatternTooLong' ? Object(external_CoreHome_["translate"])(row.problem, MAX_PATTERN) : Object(external_CoreHome_["translate"])(row.problem);
    },
    targetLabel(target) {
      var _this$catalog$dimensi;
      return ((_this$catalog$dimensi = this.catalog.dimensions.find(dimension => dimension.id === target)) === null || _this$catalog$dimensi === void 0 ? void 0 : _this$catalog$dimensi.name) || target;
    },
    /** another switch answers what its conditions were told */
    clearSwitchProblems() {
      this.rows.filter(row => row.problem === HIDDEN_WITH_NUMBER).forEach(row => {
        row.problem = '';
      });
    },
    describedBy(row) {
      const ids = [row.problem ? `fwde-filter-error-${row.id}` : '', row.operator === 'matches' ? `fwde-filter-help-${row.id}` : ''].filter(id => id !== '');
      return ids.length ? ids.join(' ') : undefined;
    },
    /** @param meant the user added it: ticking nothing in its list is asked for, not dropped */
    add(group, meant = false) {
      if (this.atConditionLimit) {
        return;
      }
      if (this.groupSwitches[group] === undefined) {
        this.groupSwitches[group] = 'all';
      }
      // the new row goes after the last row of its group, so the rows stay in group order
      let at = this.rows.length;
      this.rows.forEach((row, index) => {
        if (row.group === group) {
          at = index + 1;
        }
      });
      this.rows.splice(at, 0, {
        id: nextRowId(),
        target: 'label',
        operator: this.operatorsFor('label')[0],
        value: '',
        group,
        touched: false,
        problem: ''
      });
      this.rows[at].touched = meant && this.isCoded(this.rows[at]);
      this.openIfCoded(this.rows[at]);
    },
    /** a condition just chosen: its values are the next step */
    openIfCoded(row) {
      this.openValues = 0;
      if (this.isCoded(row)) {
        this.openList(row);
      }
    },
    addGroup() {
      if (this.atGroupLimit) {
        return;
      }
      const group = this.rows.reduce((max, row) => Math.max(max, row.group + 1), 0);
      this.groupSwitches[group] = 'all';
      this.add(group, true);
      // the focus goes to the new group's first field
      this.$nextTick(() => {
        const groups = this.$el.querySelectorAll('.fwde-filters__group');
        const last = groups[groups.length - 1];
        const select = last ? last.querySelector('select') : null;
        if (select) {
          select.focus();
        }
      });
    },
    remove(index) {
      const {
        group,
        id
      } = this.rows[index];
      if (this.openValues === id) {
        this.openValues = 0;
      }
      this.rows.splice(index, 1);
      if (!this.rows.some(row => row.group === group)) {
        // the group is gone: the later groups move up, their switches with them
        this.rows.forEach(row => {
          if (row.group > group) {
            row.group -= 1;
          }
        });
        this.groupSwitches.splice(group, 1);
      }
      this.clearSwitchProblems();
      this.emitNow();
      // the focus stays in the editor (the removed button took it along): the next row, the one
      // before, or "Add filter"
      this.$nextTick(() => {
        const root = this.$el;
        const rows = root.querySelectorAll('.fwde-filters__row');
        const row = rows[Math.min(index, rows.length - 1)];
        const target = row ? row.querySelector('select') : root.querySelector('.fwde-filters__add');
        if (target) {
          target.focus();
        }
      });
    },
    setTarget(index, event) {
      const row = this.rows[index];
      row.target = event.target.value;
      row.touched = true;
      row.problem = '';
      const operators = this.operatorsFor(row.target);
      const known = operators.includes(row.operator);
      if (this.isCoded(row) || !known) {
        // ticked values belong to the column left, a text to no number
        row.value = '';
      }
      if (!known || row.operator === 'contains' && row.value.trim() === '') {
        [row.operator] = operators;
      }
      // a text typed for the column left asks nothing any more
      if (this.source) {
        this.source.cancel();
      }
      this.suggestions[row.id] = [];
      this.openIfCoded(row);
      this.clearSwitchProblems();
      this.emitNow();
    },
    setOperator(index, event) {
      const row = this.rows[index];
      const wasCoded = this.isCoded(row);
      // the name of the one ticked value: "is" asks for the same rows with it
      const unknownName = Object(external_CoreHome_["translate"])('General_Unknown');
      const name = wasCoded ? nameOfCode(row, this.state, this.catalog, unknownName) : '';
      row.operator = event.target.value;
      if (!wasCoded && this.isCoded(row)) {
        // a text is no code, but the name of a value ticks it
        row.value = codeOfName(row, this.state, this.catalog, unknownName);
      } else if (wasCoded !== this.isCoded(row) || VALUELESS_OPERATORS.includes(row.operator)) {
        // codes are no text; "is empty" and "is not empty" have no value
        row.value = NAME_OPERATORS.includes(row.operator) ? name : '';
      }
      // asks for the typed text's suggestions or takes back what was asked
      this.suggest(row);
      if (wasCoded !== this.isCoded(row)) {
        this.openIfCoded(row);
      }
      row.touched = true;
      row.problem = '';
      this.emitNow();
    },
    /**
     * the datalist of a row whose condition compares a text on a dimension: one id from the start,
     * so the browser opens the list as soon as its options arrive
     */
    listId(row) {
      return !this.isNumberTarget(row.target) && suggestsFor(row.operator) ? `fwde-suggest-${row.id}` : undefined;
    },
    /** asks for suggestions for a row's value: a text condition on a dimension only */
    suggest(row) {
      if (this.isNumberTarget(row.target) || !suggestsFor(row.operator) || !this.source) {
        if (this.source) {
          this.source.cancel();
        }
        this.suggestions[row.id] = [];
        return;
      }
      this.source.ask(filterDimension(row.target, this.state.dimensions), row.value, values => {
        this.suggestions[row.id] = values;
      });
    },
    setValue(index, event) {
      const row = this.rows[index];
      row.value = event.target.value;
      this.suggest(row);
      row.touched = true;
      row.problem = '';
      window.clearTimeout(this.timer);
      this.timer = window.setTimeout(() => this.emitNow(), DEBOUNCE_MS);
    },
    setGroupMatch(group, value) {
      this.groupSwitches[group] = value;
      this.clearSwitchProblems();
      this.emitNow();
    },
    setOuter(value) {
      this.outer = value;
      this.clearSwitchProblems();
      this.$emit('match', value);
    },
    /**
     * Marks every row the user changed but left without a usable value, says what is missing and
     * moves the focus there (the panel's Apply). An untouched empty row (the starter row, or one
     * just added for a text) is no filter yet and passes. A regular expression is checked for its
     * length only: its syntax is the database's, the server checks it. Returns true when nothing is
     * missing.
     */
    checkComplete() {
      this.rows.forEach(row => {
        const filter = {
          target: row.target,
          operator: row.operator,
          value: row.value.trim()
        };
        const usable = this.isUsable(filter);
        const meant = row.touched || row.value.trim() !== '';
        let problem = '';
        if (row.operator === 'matches' && filter.value.length > MAX_PATTERN) {
          problem = 'FeinwerkDataExploration_FilterPatternTooLong';
        } else if (!usable && meant && this.isCoded(row)) {
          problem = 'FeinwerkDataExploration_FilterNeedsChoice';
        } else if (!usable && meant) {
          problem = this.isNumberTarget(row.target) ? 'FeinwerkDataExploration_FilterNeedsNumber' : 'FeinwerkDataExploration_FilterNeedsValue';
        }
        row.problem = problem;
      });
      const complete = this.rows.filter(row => this.isUsable(Object.assign(Object.assign({}, row), {}, {
        value: row.value.trim()
      })));
      hiddenBesideNumber(complete, this.groupSwitches, this.outer).forEach(index => {
        complete[index].problem = complete[index].problem || HIDDEN_WITH_NUMBER;
      });
      const first = this.rows.findIndex(row => row.problem !== '');
      if (first < 0) {
        return true;
      }
      this.$nextTick(() => {
        // a condition without a value ("is empty") has no input: its column's choice then
        const row = this.$el.querySelectorAll('.fwde-filters__row')[first];
        const field = row && (row.querySelector('.fwde-filters__field--value input, .fwde-filters__values') || row.querySelector('select'));
        if (field) {
          field.focus();
        }
      });
      return false;
    },
    /** hands over what is typed now, without waiting for the typing pause (the panel's Apply) */
    flush() {
      this.emitNow();
    },
    isUsable(filter) {
      const {
        dimensions,
        metrics
      } = this.state;
      return isValidFilter(filter, dimensions, metrics, this.dimensionIds);
    },
    /**
     * The usable conditions with their groups numbered from 0 in order (a group left without a
     * usable condition drops out), and the switch of each.
     */
    emitNow() {
      window.clearTimeout(this.timer);
      const valid = this.rows.map(row => ({
        target: row.target,
        operator: row.operator,
        value: row.value.trim(),
        group: row.group
      })).filter(f => this.isUsable(f));
      const kept = Array.from(new Set(valid.map(f => f.group))).sort((a, b) => a - b);
      const filters = valid.map(f => Object.assign(Object.assign({}, f), {}, {
        group: kept.indexOf(f.group)
      }));
      const groupMatch = kept.map(group => this.groupSwitches[group] || 'all');
      if (JSON.stringify(filters) !== JSON.stringify(this.state.filters)) {
        this.$emit('change', filters);
      }
      if (JSON.stringify(groupMatch) !== JSON.stringify(this.state.groupMatch)) {
        this.$emit('groupMatch', groupMatch);
      }
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FilterEditor.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FilterEditor.vue



FilterEditorvue_type_script_lang_ts.render = FilterEditorvue_type_template_id_3a75f374_render

/* harmony default export */ var FilterEditor = (FilterEditorvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/SidePanel.vue?vue&type=template&id=02573db6

const SidePanelvue_type_template_id_02573db6_hoisted_1 = ["aria-labelledby"];
const SidePanelvue_type_template_id_02573db6_hoisted_2 = {
  class: "fwde-sidepanel__header"
};
const SidePanelvue_type_template_id_02573db6_hoisted_3 = ["id"];
const SidePanelvue_type_template_id_02573db6_hoisted_4 = ["aria-label", "title"];
const SidePanelvue_type_template_id_02573db6_hoisted_5 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  "aria-hidden": "true"
}, "×", -1);
const SidePanelvue_type_template_id_02573db6_hoisted_6 = [SidePanelvue_type_template_id_02573db6_hoisted_5];
const SidePanelvue_type_template_id_02573db6_hoisted_7 = {
  class: "fwde-sidepanel__body"
};
const SidePanelvue_type_template_id_02573db6_hoisted_8 = {
  key: 0,
  class: "fwde-sidepanel__footer"
};
function SidePanelvue_type_template_id_02573db6_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Teleport"], {
    to: "body"
  }, [_ctx.open ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    key: 0,
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwde-sidepanel__backdrop", _ctx.scopeClass]),
    onClick: _cache[0] || (_cache[0] = (...args) => _ctx.requestClose && _ctx.requestClose(...args))
  }, null, 2)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Transition"], {
    name: "fwde-sidepanel"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [_ctx.open ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("section", {
      key: 0,
      ref: "panel",
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwde-sidepanel", [_ctx.scopeClass, {
        'fwde-sidepanel--narrow': _ctx.size === 'narrow'
      }]]),
      role: "dialog",
      "aria-modal": "true",
      tabindex: "-1",
      "aria-labelledby": _ctx.titleId,
      onKeydown: _cache[2] || (_cache[2] = (...args) => _ctx.onKeydown && _ctx.onKeydown(...args))
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("header", SidePanelvue_type_template_id_02573db6_hoisted_2, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("h2", {
      id: _ctx.titleId,
      class: "fwde-sidepanel__title"
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.title), 9, SidePanelvue_type_template_id_02573db6_hoisted_3), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwde-sidepanel__close",
      "aria-label": _ctx.closeLabel,
      title: _ctx.closeLabel,
      onClick: _cache[1] || (_cache[1] = (...args) => _ctx.requestClose && _ctx.requestClose(...args))
    }, SidePanelvue_type_template_id_02573db6_hoisted_6, 8, SidePanelvue_type_template_id_02573db6_hoisted_4)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", SidePanelvue_type_template_id_02573db6_hoisted_7, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderSlot"])(_ctx.$slots, "default")]), _ctx.$slots.footer ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("footer", SidePanelvue_type_template_id_02573db6_hoisted_8, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderSlot"])(_ctx.$slots, "footer")])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 42, SidePanelvue_type_template_id_02573db6_hoisted_1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]),
    _: 3
  })]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SidePanel.vue?vue&type=template&id=02573db6

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/SidePanel.vue?vue&type=script&lang=ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), ' + 'select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
/** the class on <html> that locks the page scroll while any panel is open */
const OPEN_CLASS = 'fwde-sidepanel-open';
let openPanels = 0;
let lastId = 0;
/* harmony default export */ var SidePanelvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    open: {
      type: Boolean,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    /** the close button's label (aria-label and tooltip) */
    closeLabel: {
      type: String,
      required: true
    },
    /** classes for the panel and the backdrop, e.g. the page's scope for its own styles */
    scopeClass: {
      type: String,
      default: ''
    },
    /**
     * where the focus goes when it opens: its first control ("first"), or the dialog itself
     * ("panel") when that control acts on change
     */
    initialFocus: {
      type: String,
      default: 'first'
    },
    /** 'default' (about two thirds of the page) or 'narrow' (at most 560 px, short forms) */
    size: {
      type: String,
      default: 'default'
    },
    /** closes something open inside the panel first, e.g. a list: true when there was something */
    beforeEscape: {
      type: Function,
      default: undefined
    }
  },
  emits: ['update:open'],
  data() {
    lastId += 1;
    return {
      titleId: `fwde-sidepanel-title-${lastId}`,
      opener: null,
      locked: false
    };
  },
  watch: {
    open(isOpen) {
      if (isOpen) {
        this.onOpen();
      } else {
        this.onClose();
      }
    }
  },
  mounted() {
    if (this.open) {
      this.onOpen();
    }
  },
  beforeUnmount() {
    if (this.open) {
      this.onClose();
    }
  },
  methods: {
    requestClose() {
      this.$emit('update:open', false);
    },
    onOpen() {
      const active = document.activeElement;
      this.opener = active instanceof HTMLElement && active !== document.body ? active : null;
      this.lock();
      document.addEventListener('keydown', this.onDocumentKeydown, true);
      this.$nextTick(() => {
        const panel = this.$refs.panel;
        const first = this.initialFocus === 'panel' ? undefined : this.focusables(true)[0];
        if (first) {
          first.focus();
        } else if (panel) {
          panel.focus();
        }
      });
    },
    onClose() {
      this.unlock();
      document.removeEventListener('keydown', this.onDocumentKeydown, true);
      const {
        opener
      } = this;
      this.opener = null;
      if (opener && document.contains(opener)) {
        opener.focus();
      }
    },
    lock() {
      if (!this.locked) {
        this.locked = true;
        openPanels += 1;
        document.documentElement.classList.add(OPEN_CLASS);
      }
    },
    unlock() {
      if (this.locked) {
        this.locked = false;
        openPanels = Math.max(0, openPanels - 1);
        if (openPanels === 0) {
          document.documentElement.classList.remove(OPEN_CLASS);
        }
      }
    },
    /** the panel's focusable elements; bodyFirst: those of the body, else all (the close button) */
    focusables(bodyFirst) {
      const panel = this.$refs.panel;
      if (!panel) {
        return [];
      }
      // tab stops only: not a switch's other options (tabindex -1), nothing hidden
      const all = Array.from(panel.querySelectorAll(FOCUSABLE)).filter(el => el.tabIndex >= 0 && !el.closest('[hidden]'));
      if (!bodyFirst) {
        return all;
      }
      const body = all.filter(el => el.closest('.fwde-sidepanel__body'));
      return body.length ? body : all;
    },
    /** closes the panel, unless the key was for something open inside it */
    onEscape(event) {
      const taken = event.defaultPrevented;
      event.preventDefault();
      event.stopPropagation();
      if (!taken && !(this.beforeEscape && this.beforeEscape())) {
        this.requestClose();
      }
    },
    /**
     * Keys while the focus is outside the panel, e.g. on <body> after the focused control was
     * removed (a filter row, a button swapped for its confirmation): Escape still closes, Tab comes
     * back into the panel.
     */
    onDocumentKeydown(event) {
      const panel = this.$refs.panel;
      if (!panel || panel.contains(event.target)) {
        return;
      }
      if (event.key === 'Escape') {
        this.onEscape(event);
      } else if (event.key === 'Tab') {
        event.preventDefault();
        const items = this.focusables(false);
        const target = event.shiftKey ? items[items.length - 1] : items[0];
        (target || panel).focus();
      }
    },
    onKeydown(event) {
      if (event.key === 'Escape') {
        this.onEscape(event);
        return;
      }
      if (event.key !== 'Tab') {
        return;
      }
      const items = this.focusables(false);
      if (!items.length) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const panel = this.$refs.panel;
      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SidePanel.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SidePanel.vue



SidePanelvue_type_script_lang_ts.render = SidePanelvue_type_template_id_02573db6_render

/* harmony default export */ var SidePanel = (SidePanelvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/FilterPanel.vue?vue&type=script&lang=ts





/* harmony default export */ var FilterPanelvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    FilterEditor: FilterEditor,
    SidePanel: SidePanel
  },
  props: {
    open: {
      type: Boolean,
      required: true
    },
    catalog: {
      type: Object,
      required: true
    },
    /** the applied exploration: the draft starts from its filters and match */
    state: {
      type: Object,
      required: true
    },
    actionScope: {
      type: Boolean,
      required: true
    },
    /** how much the setup offers (more with fast data) */
    limits: {
      type: Object,
      default: () => LIVE_LIMITS
    }
  },
  emits: ['update:open', 'apply'],
  data() {
    return {
      /** a new editor (rows from the applied filters) every time the panel opens */
      session: 0,
      draft: {
        filters: [],
        match: 'all',
        groupMatch: []
      }
    };
  },
  computed: {
    draftState() {
      return Object.assign(Object.assign({}, this.state), {}, {
        filters: this.draft.filters,
        match: this.draft.match,
        groupMatch: this.draft.groupMatch
      });
    }
  },
  watch: {
    open(isOpen) {
      if (isOpen) {
        this.reset();
      }
    }
  },
  created() {
    if (this.open) {
      this.reset();
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    /** Escape closes an open list of values first, the panel with its draft only after that */
    closeList() {
      const editor = this.$refs.editor;
      return !!editor && !!editor.closeList && editor.closeList();
    },
    reset() {
      this.draft = {
        filters: this.state.filters.map(filter => Object.assign({}, filter)),
        match: this.state.match,
        groupMatch: this.state.groupMatch.slice()
      };
      this.session += 1;
    },
    apply() {
      const editor = this.$refs.editor;
      // a filter left half done stays in the panel with what is missing
      if (editor && editor.checkComplete && !editor.checkComplete()) {
        return;
      }
      if (editor && editor.flush) {
        editor.flush();
      }
      // the switch between the groups matters from two groups on
      const groupCount = this.draft.groupMatch.length;
      this.$emit('apply', {
        filters: this.draft.filters,
        groupMatch: this.draft.groupMatch,
        match: groupCount > 1 ? this.draft.match : 'all'
      });
      this.$emit('update:open', false);
    },
    cancel() {
      this.$emit('update:open', false);
    },
    onPanel(isOpen) {
      if (!isOpen) {
        this.cancel();
      }
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FilterPanel.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FilterPanel.vue



FilterPanelvue_type_script_lang_ts.render = FilterPanelvue_type_template_id_7d8995e8_render

/* harmony default export */ var FilterPanel = (FilterPanelvue_type_script_lang_ts);
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/viewChips.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/**
 * The period and segment the result covers, for the chips in the result header: the
 * first entry of Matomo's segment and period lists, a segment Matomo has no name for (titled
 * unknownTitle, Matomo's "Unknown") by its definition. Nothing while comparing: Matomo's
 * comparison bar names every column then.
 */
function viewChips(segments, periods, unknownTitle) {
  if (segments.length !== 1 || periods.length !== 1) {
    return null;
  }
  const [segment] = segments;
  const segmentTitle = segment.title === unknownTitle && segment.params.segment ? segment.params.segment : segment.title;
  return {
    period: periods[0].title,
    segment: segmentTitle
  };
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/emptyState.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/**
 * What an empty result says, so it tells what to do: with filters set, that no row
 * matches them, with a button that opens the filter panel; without filters, Matomo's own message.
 */
function emptyState(filterCount) {
  return filterCount > 0 ? {
    message: 'FeinwerkDataExploration_NoRowsMatchFilters',
    editFilters: true
  } : {
    message: 'CoreHome_ThereIsNoDataForThisReport',
    editFilters: false
  };
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/ResultTable.vue?vue&type=template&id=5ac3b2e3

const ResultTablevue_type_template_id_5ac3b2e3_hoisted_1 = {
  class: "fwde-table"
};
const ResultTablevue_type_template_id_5ac3b2e3_hoisted_2 = ["aria-sort"];
const ResultTablevue_type_template_id_5ac3b2e3_hoisted_3 = ["title", "onClick"];
const ResultTablevue_type_template_id_5ac3b2e3_hoisted_4 = {
  key: 1
};
const ResultTablevue_type_template_id_5ac3b2e3_hoisted_5 = {
  class: "fwde-table__menu"
};
const ResultTablevue_type_template_id_5ac3b2e3_hoisted_6 = {
  class: "fwde-visually-hidden"
};
const ResultTablevue_type_template_id_5ac3b2e3_hoisted_7 = ["title", "onClick"];
const ResultTablevue_type_template_id_5ac3b2e3_hoisted_8 = {
  class: "fwde-table__menu"
};
const ResultTablevue_type_template_id_5ac3b2e3_hoisted_9 = {
  key: 0,
  class: "fwde-table__overcount"
};
const ResultTablevue_type_template_id_5ac3b2e3_hoisted_10 = {
  key: 1,
  class: "fwde-table__overcount fwde-table__totals-note"
};
const ResultTablevue_type_template_id_5ac3b2e3_hoisted_11 = {
  class: "fwde-table__footer"
};
const ResultTablevue_type_template_id_5ac3b2e3_hoisted_12 = {
  key: 3,
  class: "fwde-table__limit"
};
function ResultTablevue_type_template_id_5ac3b2e3_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_DimensionHeading = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("DimensionHeading");
  const _component_SummaryRow = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SummaryRow");
  const _component_DimensionValues = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("DimensionValues");
  const _component_RowMenu = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("RowMenu");
  const _component_TableScroller = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("TableScroller");
  const _component_FewVisitsNote = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("FewVisitsNote");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", ResultTablevue_type_template_id_5ac3b2e3_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_TableScroller, {
    onLayout: _ctx.onLayout
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("table", {
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["dataTable fwde-table__table", {
        'fwde-table__table--natural': _ctx.natural,
        'fwde-table__table--full': _ctx.state.fullValues,
        'fwde-table__table--joined': _ctx.joined,
        'fwde-table__table--crowded': _ctx.crowded && !_ctx.hostWraps,
        'fwde-table__table--wraps': _ctx.wraps
      }])
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("thead", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("tr", null, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.columns, column => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("th", {
        key: column.key,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
          sortable: true,
          columnSorted: _ctx.state.sort === _ctx.sortKey(column),
          'fwde-table__number': column.isMetric,
          'fwde-table__metric': column.isMetric,
          label: !column.isMetric,
          'fwde-table__dimension': !column.isMetric,
          'fwde-table__dimension-last': column.key === _ctx.lastDimension,
          'fwde-table__dimension--fit': _ctx.fitting.includes(column.key),
          'fwde-table__joined': _ctx.joined && !column.isMetric
        }),
        "aria-sort": _ctx.ariaSort(_ctx.sortKey(column))
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
        type: "button",
        class: "fwde-table__sort",
        title: _ctx.titleText(_ctx.translate('FeinwerkDataExploration_SortBy', _ctx.sortLabel(column))),
        onClick: $event => _ctx.$emit('sort', _ctx.sortKey(column))
      }, [!column.isMetric ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_DimensionHeading, {
        key: 0,
        label: column.label,
        second: column.second,
        host: column.host,
        "second-host": column.secondHost,
        wraps: _ctx.hostWraps
      }, null, 8, ["label", "second", "host", "second-host", "wraps"])) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", ResultTablevue_type_template_id_5ac3b2e3_hoisted_4, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(column.label), 1)), _ctx.state.sort === _ctx.sortKey(column) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
        key: 2,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(`sortIcon ${_ctx.state.sortOrder}`),
        "aria-hidden": "true"
      }, null, 2)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 8, ResultTablevue_type_template_id_5ac3b2e3_hoisted_3)], 10, ResultTablevue_type_template_id_5ac3b2e3_hoisted_2);
    }), 128)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", ResultTablevue_type_template_id_5ac3b2e3_hoisted_5, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", ResultTablevue_type_template_id_5ac3b2e3_hoisted_6, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_RowActions')), 1)])])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("tbody", null, [_ctx.showTotal ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_SummaryRow, {
      key: 0,
      class: "fwde-table__total",
      label: _ctx.translate('General_Total'),
      values: _ctx.total,
      state: _ctx.totalState,
      layout: _ctx.summaryLayout,
      onCalculate: _cache[0] || (_cache[0] = $event => _ctx.$emit('total-calculate'))
    }, null, 8, ["label", "values", "state", "layout"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.sortedRows, (row, index) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("tr", {
        key: index
      }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.columns, column => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
          key: column.key
        }, [column.isMetric ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", Object(external_commonjs_vue_commonjs2_vue_root_Vue_["mergeProps"])({
          key: 0,
          class: {
            'fwde-table__number': true,
            'fwde-table__metric': true,
            'fwde-cellbar': _ctx.barStyle(column.key, row) !== null
          },
          style: _ctx.barStyle(column.key, row) || undefined
        }, _ctx.fewMark(column.key, row)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.format(column.key, row[column.key])), 17)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", {
          key: 1,
          class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
            label: true,
            'fwde-table__label': true,
            'fwde-table__dimension': true,
            'fwde-table__dimension-last': column.key === _ctx.lastDimension,
            'fwde-table__dimension--fit': _ctx.fitting.includes(column.key),
            'fwde-table__dimension--opens': _ctx.opensCell(row, column.key),
            'fwde-table__joined': _ctx.joined
          }),
          title: _ctx.cellTitle(row, column.key),
          onClick: $event => _ctx.toggleValue(row, column.key, $event)
        }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_DimensionValues, {
          row: row,
          keys: _ctx.cellKeys(column.key),
          "value-keys": _ctx.valueKeys,
          "full-values": _ctx.state.fullValues,
          opened: _ctx.openValues,
          hosts: _ctx.hosts,
          "cut-ends": _ctx.cutEnds
        }, null, 8, ["row", "keys", "value-keys", "full-values", "opened", "hosts", "cut-ends"])], 10, ResultTablevue_type_template_id_5ac3b2e3_hoisted_7))], 64);
      }), 128)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", ResultTablevue_type_template_id_5ac3b2e3_hoisted_8, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_RowMenu, {
        label: _ctx.rowLabel(row),
        "can-break-down": _ctx.state.dimensions.length < _ctx.maxDimensions,
        "visits-reason": _ctx.visitsReason(row),
        "filter-reason": _ctx.filterReason(row),
        onFilter: $event => _ctx.$emit('row-filter', row),
        onBreakdown: $event => _ctx.$emit('row-breakdown', row),
        onVisits: $event => _ctx.$emit('row-visits', row)
      }, null, 8, ["label", "can-break-down", "visits-reason", "filter-reason", "onFilter", "onBreakdown", "onVisits"])])]);
    }), 128)), _ctx.showOthers ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_SummaryRow, {
      key: 1,
      class: "fwde-table__others",
      title: _ctx.translate('FeinwerkDataExploration_OthersTitle'),
      label: _ctx.translate('General_Others'),
      values: _ctx.others,
      state: _ctx.othersState,
      layout: _ctx.summaryLayout,
      onCalculate: _cache[1] || (_cache[1] = $event => _ctx.$emit('others-calculate'))
    }, null, 8, ["title", "label", "values", "state", "layout"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])], 2)]),
    _: 1
  }, 8, ["onLayout"]), _ctx.overcountKey ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", ResultTablevue_type_template_id_5ac3b2e3_hoisted_9, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.overcountKey)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.totalsNote ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", ResultTablevue_type_template_id_5ac3b2e3_hoisted_10, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_PivotTotalsNumberConditions')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.marksFewVisits ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_FewVisitsNote, {
    key: 2,
    "visits-to-add": _ctx.visitsToAdd,
    onAdd: _cache[2] || (_cache[2] = $event => _ctx.$emit('add-visits'))
  }, null, 8, ["visits-to-add"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", ResultTablevue_type_template_id_5ac3b2e3_hoisted_11, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.rowCountKey(_ctx.dataRows.length), _ctx.formatNumber(_ctx.dataRows.length))) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.$slots.limit ? ',' : '') + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderSlot"])(_ctx.$slots, "limit"), _ctx.offersFullValues ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 0,
    type: "button",
    class: "fwde-table__full",
    onClick: _cache[3] || (_cache[3] = (...args) => _ctx.toggleFullValues && _ctx.toggleFullValues(...args))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.fullValuesLabel), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), _ctx.dataRows.length >= _ctx.state.limit ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", ResultTablevue_type_template_id_5ac3b2e3_hoisted_12, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_LimitReached')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ResultTable.vue?vue&type=template&id=5ac3b2e3

// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/fewVisits.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/** a rate or a change of fewer visits says little: one visit more moves it by several percent */
const FEW_VISITS = 30;
function few(value, visits) {
  if (value === null || value === undefined || value === '' || visits === null || visits === undefined || visits === '') {
    return null;
  }
  return Number(visits) < FEW_VISITS ? Number(visits) : null;
}
/**
 * The visits behind a rate when they are few, else null; suffix names its column ('' the row's own,
 * '__c1' a comparison column, '__p1' a pivot value). A result from the archive carries no count of
 * its own: there the visits the row shows decide.
 */
function rateFewVisits(row, metric, suffix = '') {
  var _row;
  return isRate(metric) ? few(row[metric + suffix], (_row = row[`fwde_visits${suffix}`]) !== null && _row !== void 0 ? _row : row[`nb_visits${suffix}`]) : null;
}
/**
 * The visits behind the change in a comparison column when they are few. A count or sum is measured
 * against what it was: from 5 visits any percentage is chance, while from 5,000 to 5 is as clear as
 * a change can be. A rate or an average moves by chance when either side has few.
 */
function changeFewVisits(row, metric, n) {
  const change = `__c${n}__change`;
  return few(row[metric + change], row[`fwde_visits${hasShare(metric) ? `__c${n}` : change}`]);
}
/** Whether a table marks a value: any rate in these columns or any change in a compared one. */
function hasFewVisits(rows, metrics, suffixes) {
  return rows.some(row => suffixes.some(suffix => metrics.some(metric => rateFewVisits(row, metric, suffix) !== null || suffix.startsWith('__c') && changeFewVisits(row, metric, Number(suffix.substring(3))) !== null)));
}
/** The marked value's attributes: grey, the reason on hover; none for every other value. */
function fewVisitsMark(visits, translate) {
  return visits === null ? {} : {
    class: 'fwde-few',
    title: translate('FeinwerkDataExploration_FewVisits', String(visits))
  };
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/sorting.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/** A sorted copy, by the visible label: case-insensitive, numbers in natural order. */
function sortByLabel(rows, column, order, locale) {
  const direction = order === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    var _a$column, _b$column;
    return direction * String((_a$column = a[column]) !== null && _a$column !== void 0 ? _a$column : '').localeCompare(String((_b$column = b[column]) !== null && _b$column !== void 0 ? _b$column : ''), locale, {
      numeric: true,
      sensitivity: 'base'
    });
  });
}
/**
 * The database sorts dimensions by the stored value (e.g. browser codes). When every row is there,
 * the browser sorts by the label users see.
 */
function shouldSortClientSide(rowCount, limit, sortColumn) {
  return LABEL_COLUMNS.includes(sortColumn) && rowCount < limit;
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/DimensionHeading.vue?vue&type=template&id=08ab0521

const DimensionHeadingvue_type_template_id_08ab0521_hoisted_1 = {
  key: 0,
  class: "fwde-table__host"
};
const DimensionHeadingvue_type_template_id_08ab0521_hoisted_2 = {
  key: 0
};
const DimensionHeadingvue_type_template_id_08ab0521_hoisted_3 = {
  class: "fwde-table__second"
};
const DimensionHeadingvue_type_template_id_08ab0521_hoisted_4 = {
  key: 0,
  class: "fwde-table__host"
};
const DimensionHeadingvue_type_template_id_08ab0521_hoisted_5 = {
  key: 0
};
function DimensionHeadingvue_type_template_id_08ab0521_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
      'fwde-table__heading--wraps': _ctx.wraps
    })
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
      'fwde-table__first': _ctx.second !== ''
    })
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.label), 3), _ctx.host ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", DimensionHeadingvue_type_template_id_08ab0521_hoisted_1, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.parts(_ctx.host), (part, p) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: p
    }, [p > 0 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("wbr", DimensionHeadingvue_type_template_id_08ab0521_hoisted_2)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part), 1)], 64);
  }), 128))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.second ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 1
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", DimensionHeadingvue_type_template_id_08ab0521_hoisted_3, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.second), 1), _ctx.secondHost ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", DimensionHeadingvue_type_template_id_08ab0521_hoisted_4, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.parts(_ctx.secondHost), (part, p) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: p
    }, [p > 0 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("wbr", DimensionHeadingvue_type_template_id_08ab0521_hoisted_5)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part), 1)], 64);
  }), 128))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 2);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/DimensionHeading.vue?vue&type=template&id=08ab0521

// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/rows.ts



/**
 * The value a filter on the row's dimension matches: the stored value the API sends for
 * dimensions filtered on it (the label is URL- and HTML-decoded), else the label.
 */
function filterValue(row, index) {
  const stored = row[STORED_VALUES[index]];
  if (stored !== undefined && stored !== null) {
    return String(stored);
  }
  return String(row[LABEL_COLUMNS[index]]);
}
/** The label columns the row has, in order: one per row dimension. */
function rowLabelIndexes(row, dimensionCount) {
  return LABEL_COLUMNS.map((_, i) => i).filter(i => i === 0 || i < dimensionCount && row[LABEL_COLUMNS[i]] !== undefined);
}
/** the label columns the API marks as without a value ("… not defined") */
function emptyLabels(row) {
  const marked = row.fwde_empty_labels;
  return Array.isArray(marked) ? marked.map(String) : [];
}
/**
 * The row's dimension values as "equals" conditions of the given group; a column without a value
 * as "is empty".
 */
function rowConditions(state, row, group) {
  const empty = emptyLabels(row);
  return rowLabelIndexes(row, state.dimensions.length).map(i => empty.includes(LABEL_COLUMNS[i]) ? {
    target: LABEL_COLUMNS[i],
    operator: 'empty',
    value: '',
    group
  } : {
    target: LABEL_COLUMNS[i],
    operator: 'equals',
    value: filterValue(row, i),
    group
  });
}
/**
 * The conditions of one "all" list after "filter to this row": the row's dimension values as
 * "equals" conditions, in place of conditions on the same columns; the oldest give way at the
 * limit (`maxFilters`: how many the setup offers).
 */
function filtersForRow(state, row, maxFilters = LIVE_LIMITS.filters) {
  const added = rowConditions(state, row, 0);
  const targets = added.map(f => f.target);
  const kept = state.filters.filter(f => !targets.includes(f.target)).map(f => Object.assign(Object.assign({}, f), {}, {
    group: 0
  }));
  return [...kept, ...added].slice(-maxFilters);
}
/**
 * The filters after "filter to this value" or "break down": one "all"
 * list (or one condition) takes the row in (filtersForRow); with groups joined by "all", or one
 * "any" group, the row becomes a group of its own: "(A or B) and the row"; with groups joined by
 * "any", or when a new group would pass the limits, the row's conditions replace the filters
 * (another group would widen the table).
 */
function rowFilterState(state, row, maxFilters = LIVE_LIMITS.filters) {
  const groups = groupsOf(state.filters, state.groupMatch);
  const oneList = groups.length === 1 && (groups[0].match === 'all' || groups[0].filters.length < 2);
  if (groups.length === 0 || oneList) {
    return {
      filters: filtersForRow(state, row, maxFilters),
      groupMatch: ['all'],
      match: 'all'
    };
  }
  const added = rowConditions(state, row, groups.length);
  const fits = groups.length < MAX_GROUPS && state.filters.length + added.length <= maxFilters;
  if (state.match === 'all' && fits) {
    // the groups renumbered in order, the row's group after them
    const filters = groups.flatMap((group, i) => group.filters.map(f => Object.assign(Object.assign({}, f), {}, {
      group: i
    })));
    return {
      filters: [...filters, ...added],
      groupMatch: [...groups.map(group => group.match), 'all'],
      match: 'all'
    };
  }
  return {
    filters: rowConditions(state, row, 0),
    groupMatch: ['all'],
    match: 'all'
  };
}
/**
 * Whether "filter to this value" can select the row: not a value longer than a filter takes. A row
 * without a value ("… not defined") is selected by "is empty" on its empty columns;
 * without the API's list of those columns (an older answer) it cannot.
 */
function canFilterTo(row) {
  const empty = emptyLabels(row);
  if (row.fwde_no_value && empty.length === 0) {
    return false;
  }
  const values = rowLabelIndexes(row, LABEL_COLUMNS.length).filter(i => !empty.includes(LABEL_COLUMNS[i])).map(i => filterValue(row, i));
  return values.every(value => value.length <= MAX_FILTER_TEXT);
}
/**
 * The visits of a row within the page's segment as Matomo's visits log takes them, or null when
 * the row has no segment. One segment for both, or the row's beside the page's where one action
 * cannot match both (fwde_whole_visits).
 */
function visitsLogRequest(pageSegment, row) {
  const rowSegment = row.segment ? String(row.segment) : '';
  if (!rowSegment) {
    return null;
  }
  if (pageSegment && row.fwde_whole_visits) {
    return {
      segment: pageSegment,
      params: {
        intersectSegment: rowSegment
      }
    };
  }
  return {
    segment: pageSegment ? `${pageSegment};${rowSegment}` : rowSegment,
    params: {}
  };
}
/**
 * Why the visits log cannot show a row's visits (a translation key without the plugin's name), or
 * '' when it can.
 *
 * @param logEnabled the website has a visits log
 * @param logTakesRow it takes the row's segment beside the page's (since Matomo 6)
 */
function visitsReason(row, logEnabled, logTakesRow) {
  if (!logEnabled) {
    return 'VisitsLogDisabled';
  }
  if (!row.segment) {
    return 'NoVisitsForRow';
  }
  return row.fwde_whole_visits && !logTakesRow ? 'NoVisitsWithSegment' : '';
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/urlHost.ts


/**
 * Dimensions whose values are URLs as Matomo keeps them: pages without their protocol
 * ("shop.example/basket"), downloads and outlinks with it. Where every value of one of them starts
 * with the same host, the tables show the paths and name the host once in the heading, as Matomo's
 * own Pages report does; titles, filters, segments and exports keep the whole URL.
 */
const URL_DIMENSIONS = ['pageUrl', 'entryPageUrl', 'exitPageUrl', 'downloadUrl', 'outlinkUrl'];
/**
 * The columns whose long values a phone's table shortens at their end. A URL keeps its end there;
 * titles and names start with what tells them apart, and titles often end with the website's name.
 */
function cutAtEnd(narrow, dimensionIds) {
  return narrow ? LABEL_COLUMNS.filter((_, i) => i < dimensionIds.length && !URL_DIMENSIONS.includes(dimensionIds[i])) : [];
}
const HOST = /^((?:https?:\/\/)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?::\d+)?)(?=[/?#]|$)/i;
/**
 * the host a value starts with, with the protocol where the value has one (the same path over http
 * and https are two rows, which would look alike); null for any other value ("mailto:", no dot,
 * "… not defined")
 */
function hostOf(value) {
  if (typeof value !== 'string') {
    return null;
  }
  const match = HOST.exec(value);
  return match ? match[1] : null;
}
/**
 * For each label column of a URL dimension (by the row dimensions' ids, in order): the host all
 * its values start with. Columns whose values differ in their host, or are no such URL, are left
 * out; the total row and values the API marks as not defined do not count.
 */
function sharedHosts(rows, dimensions) {
  const hosts = {};
  dimensions.forEach((id, i) => {
    const column = LABEL_COLUMNS[i];
    if (!column || !URL_DIMENSIONS.includes(id)) {
      return;
    }
    const found = new Set(rows.filter(row => !row.fwde_total && !emptyLabels(row).includes(column)).map(row => hostOf(row[column])));
    const [host] = [...found];
    if (found.size === 1 && host) {
      hosts[column] = host;
    }
  });
  return hosts;
}
/** the value without the host every row shares ("/" for the host alone); others as they are */
function withoutHost(value, host) {
  if (!host || typeof value !== 'string' || hostOf(value) !== host) {
    return value;
  }
  return value.slice(host.length) || '/';
}
/**
 * The rows as their cells show them: the values of a URL column without the host it shares.
 * Widths, cuts and taps judge these; titles, filters, segments and exports keep reading the rows
 * themselves.
 */
function shownRows(rows, hosts) {
  const keys = Object.keys(hosts);
  if (keys.length === 0) {
    return rows;
  }
  return rows.map(row => {
    const shown = Object.assign({}, row);
    keys.forEach(key => {
      shown[key] = withoutHost(row[key], hosts[key]);
    });
    return shown;
  });
}
/**
 * A host in parts with a chance to break after each "." and "-" (shown with <wbr>), never inside
 * a word
 */
function hostParts(host) {
  return host.match(/^https?:\/\/|[^.-]+[.-]?|[.-]/g) || [host];
}
/**
 * The hosts a joined heading can name (keys: the label columns in order): the first dimension's
 * under its own line, the others' under the second line, where they must be one host. Two would
 * not say which is whose, so those URLs stay whole.
 */
function joinedHosts(hosts, keys) {
  const rest = keys.slice(1).filter(key => hosts[key]);
  if (new Set(rest.map(key => hosts[key])).size <= 1) {
    return hosts;
  }
  return hosts[keys[0]] ? {
    [keys[0]]: hosts[keys[0]]
  } : {};
}
/**
 * the host under each line of a joined heading: the first dimension's, then the others' one host
 */
function headingHosts(hosts, keys) {
  const rest = [...new Set(keys.slice(1).map(key => hosts[key]).filter(Boolean))];
  return [hosts[keys[0]] || '', rest.length === 1 ? rest[0] : ''];
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/DimensionHeading.vue?vue&type=script&lang=ts


/* harmony default export */ var DimensionHeadingvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    /** the dimension's name, or the joined column's first line */
    label: {
      type: String,
      required: true
    },
    /** the joined column's second line (the other dimensions' names), '' for one dimension */
    second: {
      type: String,
      default: ''
    },
    /** the host under the first line ('' for none) */
    host: {
      type: String,
      default: ''
    },
    /** the host under the second line ('' for none) */
    secondHost: {
      type: String,
      default: ''
    },
    /** whether a host may break (a table as narrow as a phone's) */
    wraps: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    parts(host) {
      return this.wraps ? hostParts(host) : [host];
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/DimensionHeading.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/DimensionHeading.vue



DimensionHeadingvue_type_script_lang_ts.render = DimensionHeadingvue_type_template_id_08ab0521_render

/* harmony default export */ var DimensionHeading = (DimensionHeadingvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/DimensionValues.vue?vue&type=template&id=41d700e3

const DimensionValuesvue_type_template_id_41d700e3_hoisted_1 = {
  class: "fwde-table__first"
};
const DimensionValuesvue_type_template_id_41d700e3_hoisted_2 = {
  class: "fwde-table__second"
};
function DimensionValuesvue_type_template_id_41d700e3_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_CellValue = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("CellValue");
  return _ctx.keys.length === 1 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_CellValue, {
    key: 0,
    value: _ctx.shown(_ctx.keys[0]),
    full: _ctx.isFull(_ctx.keys[0]),
    "cut-end": _ctx.cutEnds.includes(_ctx.keys[0])
  }, null, 8, ["value", "full", "cut-end"])) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 1
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", DimensionValuesvue_type_template_id_41d700e3_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_CellValue, {
    value: _ctx.shown(_ctx.keys[0]),
    full: _ctx.isFull(_ctx.keys[0]),
    "cut-end": _ctx.cutEnds.includes(_ctx.keys[0])
  }, null, 8, ["value", "full", "cut-end"])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", DimensionValuesvue_type_template_id_41d700e3_hoisted_2, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.keys.slice(1), (key, k) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: key
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_CellValue, {
      value: _ctx.shown(key),
      full: _ctx.isFull(key),
      "cut-end": _ctx.cutEnds.includes(key),
      dot: k < _ctx.keys.length - 2
    }, null, 8, ["value", "full", "cut-end", "dot"]), k < _ctx.keys.length - 2 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 0
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' '))], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64);
  }), 128))])], 64));
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/DimensionValues.vue?vue&type=template&id=41d700e3

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/CellValue.vue?vue&type=template&id=3d7d6a30

const CellValuevue_type_template_id_3d7d6a30_hoisted_1 = {
  key: 0
};
const CellValuevue_type_template_id_3d7d6a30_hoisted_2 = {
  key: 0,
  class: "fwde-table__glue"
};
const CellValuevue_type_template_id_3d7d6a30_hoisted_3 = {
  class: "fwde-table__join"
};
const CellValuevue_type_template_id_3d7d6a30_hoisted_4 = {
  class: "fwde-ellipsis__head"
};
const CellValuevue_type_template_id_3d7d6a30_hoisted_5 = {
  class: "fwde-ellipsis__tail"
};
const CellValuevue_type_template_id_3d7d6a30_hoisted_6 = {
  key: 0,
  class: "fwde-table__join"
};
function CellValuevue_type_template_id_3d7d6a30_render(_ctx, _cache, $props, $setup, $data, $options) {
  return _ctx.full ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
    key: 0,
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
      'fwde-fullvalue': true,
      'fwde-fullvalue--long': _ctx.long
    })
  }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.shownParts[0], (part, p) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: p
    }, [p > 0 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("wbr", CellValuevue_type_template_id_3d7d6a30_hoisted_1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part), 1)], 64);
  }), 128)), _ctx.dot ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", CellValuevue_type_template_id_3d7d6a30_hoisted_2, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.shownParts[1]), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", CellValuevue_type_template_id_3d7d6a30_hoisted_3, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.JOIN_DOT), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 2)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
    key: 1,
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
      'fwde-ellipsis': true,
      'fwde-ellipsis--long': _ctx.long
    })
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", CellValuevue_type_template_id_3d7d6a30_hoisted_4, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.headTail[0]), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", CellValuevue_type_template_id_3d7d6a30_hoisted_5, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.headTail[1]), 1), _ctx.dot ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", CellValuevue_type_template_id_3d7d6a30_hoisted_6, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.JOIN_DOT), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])], 2));
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/CellValue.vue?vue&type=template&id=3d7d6a30

// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/cellBars.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
function positive(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}
/**
 * The largest value of the given columns in the data rows (the total row left out): what a cell
 * bar is measured against. 0 when there is none.
 */
function barMaximum(rows, keys) {
  let maximum = 0;
  rows.forEach(row => {
    if (row.fwde_total) {
      return;
    }
    keys.forEach(key => {
      const value = positive(row[key]);
      if (value !== null && value > maximum) {
        maximum = value;
      }
    });
  });
  return maximum;
}
/** The width of a cell's bar in percent, one decimal; null for no bar (no value, 0 or less). */
function cellBarWidth(value, maximum) {
  const number = positive(value);
  if (number === null || maximum <= 0) {
    return null;
  }
  return Math.round(Math.min(100, number / maximum * 100) * 10) / 10;
}
let segmenter;
/** The label's characters as a reader sees them: an emoji or a flag is one character. */
function characters(label) {
  if (segmenter === undefined) {
    const {
      Segmenter
    } = Intl;
    segmenter = typeof Segmenter === 'function' ? new Segmenter(undefined, {
      granularity: 'grapheme'
    }) : null;
  }
  if (!segmenter) {
    return Array.from(label); // code points: browsers without Intl.Segmenter
  }
  return Array.from(segmenter.segment(label), part => part.segment);
}
/**
 * A label split for shortening in the middle: the head shrinks with an ellipsis, the tail keeps
 * the last characters (the end of a URL). Short labels stay whole.
 */
function headAndTail(label, tail = 14) {
  if (label.length <= tail + 6) {
    return [label, ''];
  }
  const chars = characters(label);
  if (chars.length <= tail + 6) {
    return [label, ''];
  }
  // a space at the split would vanish at the end or start of a line: keep it as a no-break space
  return [chars.slice(0, chars.length - tail).join('').replace(/ $/, '\u00a0'), chars.slice(chars.length - tail).join('').replace(/^ /, '\u00a0')];
}
/** a column whose values are all short enough to show whole (none splits into head and tail) */
function shortValues(rows, key) {
  return rows.every(row => {
    var _row$key;
    return headAndTail(String((_row$key = row[key]) !== null && _row$key !== void 0 ? _row$key : ''))[1] === '';
  });
}
/**
 * The dimension columns that are only as wide as their values: every one but the last, always for
 * short values, for long ones while the table has room. The last dimension takes the free width,
 * so the dimensions stay together on the left and the metrics follow them.
 */
function fittingDimensions(rows, keys, roomy, fullValues) {
  return keys.slice(0, -1).filter(key => roomy && !fullValues || shortValues(rows, key));
}
/**
 * Long values of a fitting column shown on one line at their natural width (up to the usual 32em),
 * while the table has room.
 */
function naturalWidth(rows, keys, roomy, fullValues) {
  return roomy && !fullValues && keys.slice(0, -1).some(key => !shortValues(rows, key));
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/valueCut.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/**
 * Whether the table shows a long value or a pivot heading cut (the head's one line clamped, or
 * an ellipsis): only then does "Show full values" change anything.
 */
function anyValueCut(root) {
  if (!root || typeof root.querySelectorAll !== 'function') {
    return false;
  }
  const cut = el => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
  return Array.from(root.querySelectorAll('.fwde-ellipsis--long .fwde-ellipsis__head, th.fwde-pivot__group')).some(cut);
}
/**
 * A long value in parts with a chance to break after "/" and before "?" and "&" (shown with
 * <wbr> between them, the text unchanged), so a whole URL wraps at its separators instead of
 * inside a word. A path's leading "/" stays with its first part.
 */
function breakParts(value) {
  const parts = [];
  let current = '';
  Array.from(value).forEach(ch => {
    if ((ch === '?' || ch === '&') && current !== '') {
      parts.push(current);
      current = '';
    }
    current += ch;
    if (ch === '/' && !(parts.length === 0 && current === '/')) {
      parts.push(current);
      current = '';
    }
  });
  if (current !== '') {
    parts.push(current);
  }
  return parts;
}
/**
 * Only a long value is ever shortened, so only a long one opens on a click or tap (phones have no
 * hover title).
 */
function opensOnClick(value) {
  return headAndTail(String(value))[1] !== '';
}
/**
 * One value cell by its row's dimension values and its column, so an opened value stays opened
 * when sorted.
 */
function valueCellKey(row, dimensionKeys, columnKey) {
  return [...dimensionKeys.map(key => String(row[key])), columnKey].join('\u001f');
}
/**
 * Text selected inside the cell: that click selected text, it neither opens nor shortens the
 * value.
 */
function selectingIn(cell) {
  const selection = typeof window !== 'undefined' && window.getSelection ? window.getSelection() : null;
  if (!selection || selection.isCollapsed || !cell || typeof cell.contains !== 'function') {
    return false;
  }
  return cell.contains(selection.anchorNode);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/joinedLabels.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */



/** the dot after a value in the joined column, kept inside the value's element */
const JOIN_DOT = `\u00a0${LABEL_JOIN.trim()}`;
/** the join shown in the joined heading: the line may break after the dot, never before it */
const JOIN_SHOWN = `${JOIN_DOT} `;
/**
 * A value shown whole, split where it may wrap, with its last character (as a reader sees it)
 * apart: the dot after the value is glued to that character, since a long value may otherwise
 * wrap anywhere, also right before the dot.
 */
function glueLast(parts) {
  var _parts, _last$pop;
  const last = characters((_parts = parts[parts.length - 1]) !== null && _parts !== void 0 ? _parts : '');
  const end = (_last$pop = last.pop()) !== null && _last$pop !== void 0 ? _last$pop : '';
  const rest = parts.slice(0, -1);
  return [last.length ? [...rest, last.join('')] : rest, end];
}
/**
 * The heading of the joined column in two lines, as its cells show the values: the first
 * dimension's name, then the others' names with dots between them. A name never breaks and the
 * second line wraps only after a dot, so the heading never sets the column's width.
 */
function joinedHeading(names) {
  var _whole$;
  const whole = names.map(name => name.replace(/ /g, '\u00a0'));
  return [(_whole$ = whole[0]) !== null && _whole$ !== void 0 ? _whole$ : '', whole.slice(1).join(JOIN_SHOWN)];
}
/** whether a table is as narrow as a phone's (measured, not 0) */
function onPhone(boxWidth) {
  return boxWidth > 0 && boxWidth < NARROW_WIDTH;
}
/**
 * Whether a table shows the dimensions of a row in one column, joined as the chart joins them: on
 * a table narrower than NARROW_WIDTH (a phone) with more than one dimension, so a whole metric
 * column stays in view beside them. Not before the table's width is known (0): a table starts with
 * a column per dimension.
 */
function joinsDimensions(boxWidth, dimensions) {
  return dimensions > 1 && onPhone(boxWidth);
}
/**
 * The dimension the joined heading sorts by: the one the table is sorted by (a click turns its
 * order round, as on its own heading), else the first.
 */
function joinedSortKey(sort, dimensionKeys) {
  return dimensionKeys.includes(sort) ? sort : dimensionKeys[0];
}
/**
 * The open values after a tap on a dimension cell showing the values of keys (one, or every
 * dimension of the row in the joined column): its long values open, or all shorten again when
 * one of them is open. shown: the row as the cell shows it (paths of URLs whose host the heading
 * names), which decides what is long; the opened cells are keyed by the row itself.
 */
function toggleOpened(opened, row, dimensionKeys, keys, shown = row) {
  const cells = keys.filter(key => opensOnClick(shown[key])).map(key => valueCellKey(row, dimensionKeys, key));
  const open = !cells.some(cell => opened[cell]);
  const next = Object.assign({}, opened);
  cells.forEach(cell => {
    next[cell] = open;
  });
  return next;
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/CellValue.vue?vue&type=script&lang=ts




/* harmony default export */ var CellValuevue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    value: {
      type: null,
      required: true
    },
    /** whole instead of shortened */
    full: {
      type: Boolean,
      default: false
    },
    /** a dot follows the value (in a phone's joined cell) */
    dot: {
      type: Boolean,
      default: false
    },
    /** shortened at its end: in a narrow column the end of a title says less than its start */
    cutEnd: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      JOIN_DOT: JOIN_DOT
    };
  },
  computed: {
    headTail() {
      return this.long && this.cutEnd ? [String(this.value), ''] : headAndTail(String(this.value));
    },
    /** a long value (with a tail) may shrink when the table runs out of room; a short one never */
    long() {
      return headAndTail(String(this.value))[1] !== '';
    },
    /**
     * the value's parts with a break chance between them (a short value whole), and the last
     * character of a long one when a dot follows (a short value stays on one line anyway)
     */
    shownParts() {
      const text = String(this.value);
      const parts = this.long ? breakParts(text) : [text];
      return this.dot && this.long ? glueLast(parts) : [parts, ''];
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/CellValue.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/CellValue.vue



CellValuevue_type_script_lang_ts.render = CellValuevue_type_template_id_3d7d6a30_render

/* harmony default export */ var CellValue = (CellValuevue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/DimensionValues.vue?vue&type=script&lang=ts




/* harmony default export */ var DimensionValuesvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    CellValue: CellValue
  },
  props: {
    row: {
      type: Object,
      required: true
    },
    /** the keys of the values the cell shows: its own, or every dimension of the row */
    keys: {
      type: Array,
      required: true
    },
    /** the keys of the row's dimensions, which name an opened value (valueCellKey) */
    valueKeys: {
      type: Array,
      required: true
    },
    /** every value whole (full values switch) */
    fullValues: {
      type: Boolean,
      default: false
    },
    /** values opened with a tap, by valueCellKey */
    opened: {
      type: Object,
      default: () => ({})
    },
    /** the host all values of a URL dimension share, by key: the cell shows the paths */
    hosts: {
      type: Object,
      default: () => ({})
    },
    /** the keys whose long values are shortened at their end (on a phone: all but URLs) */
    cutEnds: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    shown(key) {
      return withoutHost(this.row[key], this.hosts[key]);
    },
    isFull(key) {
      return this.fullValues || !!this.opened[valueCellKey(this.row, this.valueKeys, key)];
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/DimensionValues.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/DimensionValues.vue



DimensionValuesvue_type_script_lang_ts.render = DimensionValuesvue_type_template_id_41d700e3_render

/* harmony default export */ var DimensionValues = (DimensionValuesvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/FewVisitsNote.vue?vue&type=template&id=ba743a5a

const FewVisitsNotevue_type_template_id_ba743a5a_hoisted_1 = {
  class: "fwde-table__overcount fwde-table__few-note",
  tabindex: "-1"
};
function FewVisitsNotevue_type_template_id_ba743a5a_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", FewVisitsNotevue_type_template_id_ba743a5a_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FewVisitsNote', String(_ctx.FEW_VISITS))) + " ", 1), _ctx.visitsToAdd ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 0,
    type: "button",
    class: "fwde-table__few-add",
    onClick: _cache[0] || (_cache[0] = (...args) => _ctx.add && _ctx.add(...args))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FewVisitsAdd', _ctx.visitsToAdd)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FewVisitsNote.vue?vue&type=template&id=ba743a5a

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/FewVisitsNote.vue?vue&type=script&lang=ts



/* harmony default export */ var FewVisitsNotevue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    /** the metric's name in this table; '' where it is there already or does not fit */
    visitsToAdd: {
      type: String,
      default: ''
    }
  },
  emits: ['add'],
  data() {
    return {
      FEW_VISITS: FEW_VISITS
    };
  },
  watch: {
    /** the link goes once the metric is chosen: a focus on it stays on the line */
    visitsToAdd(name) {
      const root = this.$el;
      if (!name && root.contains(document.activeElement)) {
        root.focus({
          preventScroll: true
        });
      }
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    add() {
      this.$emit('add');
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FewVisitsNote.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FewVisitsNote.vue



FewVisitsNotevue_type_script_lang_ts.render = FewVisitsNotevue_type_template_id_ba743a5a_render

/* harmony default export */ var FewVisitsNote = (FewVisitsNotevue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/RowMenu.vue?vue&type=template&id=63e2adf0

const RowMenuvue_type_template_id_63e2adf0_hoisted_1 = {
  ref: "root",
  class: "fwde-rowmenu"
};
const RowMenuvue_type_template_id_63e2adf0_hoisted_2 = ["aria-expanded", "aria-label"];
const RowMenuvue_type_template_id_63e2adf0_hoisted_3 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-more-verti",
  "aria-hidden": "true"
}, null, -1);
const RowMenuvue_type_template_id_63e2adf0_hoisted_4 = [RowMenuvue_type_template_id_63e2adf0_hoisted_3];
const RowMenuvue_type_template_id_63e2adf0_hoisted_5 = ["disabled", "title"];
const RowMenuvue_type_template_id_63e2adf0_hoisted_6 = {
  key: 0
};
const RowMenuvue_type_template_id_63e2adf0_hoisted_7 = ["disabled", "title"];
const RowMenuvue_type_template_id_63e2adf0_hoisted_8 = {
  key: 1
};
const RowMenuvue_type_template_id_63e2adf0_hoisted_9 = {
  class: "fwde-rowmenu__reason"
};
const RowMenuvue_type_template_id_63e2adf0_hoisted_10 = ["disabled", "title"];
const RowMenuvue_type_template_id_63e2adf0_hoisted_11 = {
  key: 0,
  class: "fwde-rowmenu__reason"
};
function RowMenuvue_type_template_id_63e2adf0_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", RowMenuvue_type_template_id_63e2adf0_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    ref: "toggle",
    type: "button",
    class: "fwde-icon-button fwde-rowmenu__toggle",
    "aria-haspopup": "true",
    "aria-expanded": _ctx.open ? 'true' : 'false',
    "aria-label": _ctx.translate('FeinwerkDataExploration_RowMenu', _ctx.label),
    onClick: _cache[0] || (_cache[0] = (...args) => _ctx.toggle && _ctx.toggle(...args))
  }, RowMenuvue_type_template_id_63e2adf0_hoisted_4, 8, RowMenuvue_type_template_id_63e2adf0_hoisted_2), _ctx.open ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("ul", {
    key: 0,
    ref: "list",
    class: "fwde-menu__list fwde-rowmenu__list",
    style: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeStyle"])(_ctx.menuStyle)
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("li", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwde-menu__item fwde-rowmenu__filter",
    disabled: !!_ctx.filterReason,
    title: _ctx.filterReason,
    onClick: _cache[1] || (_cache[1] = $event => _ctx.choose('filter'))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_RowFilter')), 9, RowMenuvue_type_template_id_63e2adf0_hoisted_5)]), _ctx.canBreakDown ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", RowMenuvue_type_template_id_63e2adf0_hoisted_6, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwde-menu__item fwde-rowmenu__breakdown",
    disabled: !!_ctx.filterReason,
    title: _ctx.filterReason,
    onClick: _cache[2] || (_cache[2] = $event => _ctx.choose('breakdown'))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_RowBreakDown')), 9, RowMenuvue_type_template_id_63e2adf0_hoisted_7)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.filterReason ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", RowMenuvue_type_template_id_63e2adf0_hoisted_8, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", RowMenuvue_type_template_id_63e2adf0_hoisted_9, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.filterReason), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("li", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwde-menu__item fwde-rowmenu__visits",
    disabled: !!_ctx.visitsReason,
    title: _ctx.visitsReason,
    onClick: _cache[3] || (_cache[3] = $event => _ctx.choose('visits'))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_RowShowVisits')), 9, RowMenuvue_type_template_id_63e2adf0_hoisted_10), _ctx.visitsReason ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", RowMenuvue_type_template_id_63e2adf0_hoisted_11, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.visitsReason), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])], 4)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 512);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/RowMenu.vue?vue&type=template&id=63e2adf0

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/RowMenu.vue?vue&type=script&lang=ts


/* harmony default export */ var RowMenuvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    label: {
      type: String,
      required: true
    },
    canBreakDown: {
      type: Boolean,
      required: true
    },
    /** why the visits cannot be shown, empty when they can */
    visitsReason: {
      type: String,
      default: ''
    },
    /** why the row cannot be filtered to (or broken down), empty when it can */
    filterReason: {
      type: String,
      default: ''
    }
  },
  emits: ['filter', 'breakdown', 'visits'],
  data() {
    return {
      open: false,
      menuStyle: {}
    };
  },
  watch: {
    // listeners only while open: a table has up to 1,000 rows, each with a menu
    open(isOpen) {
      if (isOpen) {
        document.addEventListener('click', this.onDocumentClick);
        document.addEventListener('keydown', this.onKeydown);
        // the menu is placed over the page (the table scrolls sideways and would cut it off)
        window.addEventListener('scroll', this.close, true);
      } else {
        this.removeListeners();
      }
    }
  },
  beforeUnmount() {
    this.removeListeners();
  },
  methods: {
    translate: external_CoreHome_["translate"],
    toggle(event) {
      if (this.open) {
        this.open = false;
        return;
      }
      const box = event.currentTarget.getBoundingClientRect();
      this.menuStyle = {
        position: 'fixed',
        top: `${Math.round(box.bottom + 4)}px`,
        left: `${Math.max(8, Math.round(box.right - 240))}px`,
        right: 'auto'
      };
      this.open = true;
      this.$nextTick(() => this.keepInWindow(box));
    },
    /** above the button where the window ends before the menu does (scrolling would close it) */
    keepInWindow(button) {
      const list = this.$refs.list;
      if (!list || button.bottom + 4 + list.offsetHeight <= window.innerHeight - 8) {
        return;
      }
      const top = Math.max(8, Math.round(button.top - 4 - list.offsetHeight));
      this.menuStyle = Object.assign(Object.assign({}, this.menuStyle), {}, {
        top: `${top}px`
      });
    },
    close() {
      this.open = false;
    },
    removeListeners() {
      document.removeEventListener('click', this.onDocumentClick);
      document.removeEventListener('keydown', this.onKeydown);
      window.removeEventListener('scroll', this.close, true);
    },
    choose(action) {
      this.open = false;
      this.$emit(action);
    },
    onDocumentClick(event) {
      const root = this.$refs.root;
      if (this.open && root && !root.contains(event.target)) {
        this.open = false;
      }
    },
    onKeydown(event) {
      if (event.key === 'Escape') {
        this.open = false;
        const toggle = this.$refs.toggle;
        if (toggle) {
          toggle.focus();
        }
      }
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/RowMenu.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/RowMenu.vue



RowMenuvue_type_script_lang_ts.render = RowMenuvue_type_template_id_63e2adf0_render

/* harmony default export */ var RowMenu = (RowMenuvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/SummaryRow.vue?vue&type=template&id=c0c6839c

const SummaryRowvue_type_template_id_c0c6839c_hoisted_1 = {
  tabindex: "-1"
};
const SummaryRowvue_type_template_id_c0c6839c_hoisted_2 = ["colspan"];
const SummaryRowvue_type_template_id_c0c6839c_hoisted_3 = {
  key: 0,
  class: "fwde-table__others-loading"
};
const SummaryRowvue_type_template_id_c0c6839c_hoisted_4 = {
  key: 0,
  class: "fwde-table__others-failed"
};
const SummaryRowvue_type_template_id_c0c6839c_hoisted_5 = ["aria-label"];
const SummaryRowvue_type_template_id_c0c6839c_hoisted_6 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", {
  class: "fwde-table__menu"
}, null, -1);
function SummaryRowvue_type_template_id_c0c6839c_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("tr", SummaryRowvue_type_template_id_c0c6839c_hoisted_1, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.layout.dimensionColumns, column => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", {
      key: column.key,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
        label: true,
        'fwde-table__label': true,
        'fwde-table__dimension': true,
        'fwde-table__dimension-last': column.key === _ctx.layout.lastDimension,
        'fwde-table__dimension--fit': _ctx.layout.fitting.includes(column.key)
      })
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(column.key === 'label' ? _ctx.label : ''), 3);
  }), 128)), _ctx.values && _ctx.state === 'done' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.layout.metricColumns, column => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", Object(external_commonjs_vue_commonjs2_vue_root_Vue_["mergeProps"])({
      key: column.key,
      class: "fwde-table__number fwde-table__metric"
    }, _ctx.layout.mark(column.key, _ctx.values)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.layout.format(column.key, _ctx.values[column.key])), 17);
  }), 128)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", {
    key: 1,
    class: "fwde-table__others-action",
    colspan: _ctx.layout.metricColumns.length
  }, [_ctx.state === 'loading' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", SummaryRowvue_type_template_id_c0c6839c_hoisted_3, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('General_LoadingData')), 1)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 1
  }, [_ctx.state === 'failed' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", SummaryRowvue_type_template_id_c0c6839c_hoisted_4, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_NotCalculated')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwde-button fwde-table__others-calculate",
    "aria-label": `${_ctx.label}: ${_ctx.action}`,
    onClick: _cache[0] || (_cache[0] = $event => _ctx.calculate())
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.action), 9, SummaryRowvue_type_template_id_c0c6839c_hoisted_5)], 64))], 8, SummaryRowvue_type_template_id_c0c6839c_hoisted_2)), SummaryRowvue_type_template_id_c0c6839c_hoisted_6]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SummaryRow.vue?vue&type=template&id=c0c6839c

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/SummaryRow.vue?vue&type=script&lang=ts


/* harmony default export */ var SummaryRowvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    label: {
      type: String,
      required: true
    },
    /** the table's columns and formats */
    layout: {
      type: Object,
      required: true
    },
    values: {
      type: Object,
      default: null
    },
    state: {
      type: String,
      required: true
    }
  },
  emits: ['calculate'],
  data() {
    return {
      /** the button was pressed: it goes, and with it the focus */
      pressed: false
    };
  },
  computed: {
    action() {
      return Object(external_CoreHome_["translate"])(this.state === 'failed' ? 'FeinwerkDataExploration_TryAgain' : 'FeinwerkDataExploration_OthersCalculate');
    }
  },
  watch: {
    state(state) {
      if (!this.pressed || state === 'loading') {
        return;
      }
      this.pressed = false;
      this.$nextTick(() => {
        const {
          activeElement
        } = document;
        if (!activeElement || activeElement === document.body) {
          const row = this.$el;
          // the calculation can take long: a user who has scrolled on stays there
          (row.querySelector('button') || row).focus({
            preventScroll: true
          });
        }
      });
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    calculate() {
      this.pressed = true;
      this.$emit('calculate');
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SummaryRow.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SummaryRow.vue



SummaryRowvue_type_script_lang_ts.render = SummaryRowvue_type_template_id_c0c6839c_render

/* harmony default export */ var SummaryRow = (SummaryRowvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/TableScroller.vue?vue&type=template&id=841a790a

function TableScrollervue_type_template_id_841a790a_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwde-table__frame", {
      'fwde-table__frame--more-left': _ctx.edges.left,
      'fwde-table__frame--more-right': _ctx.edges.right,
      [`fwde-table__frame--sticky-${_ctx.sticky.count}`]: _ctx.sticky.count > 0
    }]),
    style: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeStyle"])(_ctx.stickyStyle)
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", {
    ref: "scroller",
    class: "fwde-table__scroller",
    onScrollPassive: _cache[0] || (_cache[0] = (...args) => _ctx.measureEdges && _ctx.measureEdges(...args))
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderSlot"])(_ctx.$slots, "default")], 544)], 6);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/TableScroller.vue?vue&type=template&id=841a790a

// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/scrollEdges.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/**
 * Which sides of a box hide content, from its scroll position and widths (pixels). A pixel of
 * rounding counts as nothing hidden, so a table that just fits shows no shadow.
 */
function scrollEdges(scrollLeft, clientWidth, scrollWidth) {
  const hidden = scrollWidth - clientWidth;
  if (hidden <= 1) {
    return {
      left: false,
      right: false
    };
  }
  return {
    left: scrollLeft > 1,
    right: scrollLeft < hidden - 1
  };
}
/** up to this many dimensions always have a column of their own beside the numbers */
const OWN_COLUMNS = 3;
/** Whether an exploration has so many dimensions that their columns can crowd out the numbers. */
function mayCrowd(dimensions) {
  return dimensions > OWN_COLUMNS;
}
/**
 * Whether the dimensions of a row share one column because their own columns leave no room for one
 * whole number column beside them (four and five dimensions only). They keep sharing it until the
 * box gets wider, then their own columns are tried again, so the two never alternate.
 */
function crowdedAfter(crowded, dimensions, layout, lastWidth) {
  if (!mayCrowd(dimensions)) {
    return false;
  }
  if (crowded) {
    return layout.width <= lastWidth + 1;
  }
  return layout.overflow && (layout.dimensions || 0) + (layout.number || 0) > layout.width;
}
/**
 * Whether a table with two dimensions shows its first one at its natural width (as wide as its
 * longest value, so the second sits right next to it and takes the free width)
 * or lets long values shrink (the look when room is short). A table that does not fit in natural
 * width shrinks; one that shrank tries the natural width again only when its box gets wider, so
 * the two never alternate.
 */
function roomyAfter(roomy, natural, layout, lastWidth) {
  if (layout.overflow && natural) {
    return false;
  }
  if (!roomy && layout.width > lastWidth + 1) {
    return true;
  }
  return roomy;
}
/**
 * Whether the headings of the number columns take several lines: once the table still scrolls
 * sideways after its other means (isSettled: this layout made neither the first dimension shrink
 * nor the dimensions share a column). They keep their lines until the box gets wider, then one line
 * is tried again, so the two never alternate.
 */
function wrapsAfter(wraps, isSettled, layout, lastWidth) {
  if (wraps) {
    return layout.width <= lastWidth + 1;
  }
  return isSettled && layout.overflow;
}
/** the kept dimension columns take at most this share of the box */
const STICKY_SHARE = 0.6;
/**
 * Which leading dimension columns stay in view while the table scrolls sideways (as Matomo keeps
 * a report's label column): as many as fit into 60 % of the box and still leave `room` beside
 * them (the widest number column, or the last one with the row menu after it), so every number
 * can be read whole next to its row's values. None while the table fits, and none when the first
 * one alone is too wide.
 */
function stickyColumns(dimensionWidths, room, boxWidth, overflow) {
  const lefts = [];
  let width = 0;
  if (overflow) {
    for (let i = 0; i < dimensionWidths.length; i += 1) {
      const next = width + dimensionWidths[i];
      if (next > boxWidth * STICKY_SHARE || next + room > boxWidth) {
        break;
      }
      lefts.push(width);
      width = next;
    }
  }
  return {
    count: lefts.length,
    lefts,
    width
  };
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/TableScroller.vue?vue&type=script&lang=ts


/* harmony default export */ var TableScrollervue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  emits: ['layout'],
  data() {
    return {
      edges: {
        left: false,
        right: false
      },
      /** the last layout reported, its values joined */
      reported: '',
      observer: null,
      sticky: {
        count: 0,
        lefts: [],
        width: 0
      }
    };
  },
  computed: {
    /** where the second and third kept columns start, and the kept width for the edge shadow */
    stickyStyle() {
      if (!this.sticky.count) {
        return undefined;
      }
      const style = {
        '--fwde-stick-width': `${this.sticky.width}px`
      };
      this.sticky.lefts.slice(1).forEach((left, i) => {
        style[`--fwde-stick-${i + 2}`] = `${left}px`;
      });
      return style;
    }
  },
  mounted() {
    window.addEventListener('resize', this.measure);
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => this.measure());
      const scroller = this.$refs.scroller;
      this.observer.observe(scroller);
      if (scroller.firstElementChild) {
        this.observer.observe(scroller.firstElementChild);
      }
    }
    this.measure();
  },
  updated() {
    this.measure();
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.measure);
    if (this.observer) {
      this.observer.disconnect();
    }
  },
  methods: {
    /** scrolling changes only the shadows, never the widths */
    measureEdges() {
      const scroller = this.$refs.scroller;
      if (!scroller) {
        return;
      }
      const next = scrollEdges(scroller.scrollLeft, scroller.clientWidth, scroller.scrollWidth);
      if (next.left !== this.edges.left || next.right !== this.edges.right) {
        this.edges = next;
      }
    },
    /**
     * the columns' widths, from the first row of values (each cell is its column; a total row still
     * to come has one cell for all dimensions)
     */
    columnWidths(scroller) {
      const row = scroller.querySelector('tbody tr:not(.fwde-table__total)');
      const cells = row ? Array.from(row.children) : [];
      return name => cells.filter(cell => cell.classList.contains(name)).map(cell => cell.getBoundingClientRect().width);
    },
    /** which dimension columns stay in view */
    measureSticky(widths, boxWidth, overflow) {
      const numbers = widths('fwde-table__number');
      const menu = widths('fwde-table__menu').reduce((sum, width) => sum + width, 0);
      // the widest number column, or the last one with the row menu after it at the table's end
      const room = Math.max(0, ...numbers, numbers.length ? numbers[numbers.length - 1] + menu : 0);
      const next = stickyColumns(widths('fwde-table__dimension'), room, boxWidth, overflow);
      if (JSON.stringify(next) !== JSON.stringify(this.sticky)) {
        this.sticky = next;
      }
    },
    measure() {
      var _scroller$firstElemen;
      const scroller = this.$refs.scroller;
      if (!scroller) {
        return;
      }
      this.measureEdges();
      const widths = this.columnWidths(scroller);
      const layout = {
        overflow: scroller.scrollWidth - scroller.clientWidth > 1,
        width: scroller.clientWidth,
        dimensions: Math.round(widths('fwde-table__dimension').reduce((sum, width) => sum + width, 0)),
        number: Math.round(widths('fwde-table__number')[0] || 0)
      };
      this.measureSticky(widths, layout.width, layout.overflow);
      // the table's own width and its columns' too: new rows at their natural width may overflow a
      // box that the shrunk table overflowed already; while it overflows its classes as well, since
      // what it tried last may have changed no width
      const key = [layout.overflow, layout.width, scroller.scrollWidth, layout.dimensions, layout.number, layout.overflow ? (_scroller$firstElemen = scroller.firstElementChild) === null || _scroller$firstElemen === void 0 ? void 0 : _scroller$firstElemen.className : ''].join('|');
      if (key !== this.reported) {
        this.reported = key;
        this.$emit('layout', layout);
      }
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/TableScroller.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/TableScroller.vue



TableScrollervue_type_script_lang_ts.render = TableScrollervue_type_template_id_841a790a_render

/* harmony default export */ var TableScroller = (TableScrollervue_type_script_lang_ts);
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/additivity.ts

/**
 * Whether the rows of a table add up to its total: every counted unit of
 * every chosen metric belongs to exactly one row. Only then an "Others" row and a donut are exact;
 * otherwise the table shows a hint. The same rule as Engine/Additivity.php.
 */
/** what a distinct count counts (it can fall into several rows whatever the dimensions) */
const DISTINCT_UNIT = {
  nb_uniq_visitors: 'visitor',
  sum_daily_nb_uniq_visitors: 'visitor',
  nb_uniq_pageviews: 'visit'
};
/** whether a visit can fall into several rows: a dimension is about its single actions */
function visitsRepeat(state, catalog) {
  const dimensions = state.dimensions.map(id => catalog.dimensions.find(d => d.id === id));
  const metrics = state.metrics.map(id => catalog.metrics.find(m => m.id === id));
  const actionTable = dimensions.some(d => (d === null || d === void 0 ? void 0 : d.scope) === 'action') || metrics.some(m => (m === null || m === void 0 ? void 0 : m.scope) === 'action');
  // the time dimensions read the action time in an action table, so a visit can span several
  return dimensions.some(d => (d === null || d === void 0 ? void 0 : d.scope) === 'action' || actionTable && (d === null || d === void 0 ? void 0 : d.group) === 'time');
}
/** The unit that can count in several rows, null when the rows add up. */
function overcountUnit(state, catalog) {
  const distinct = state.metrics.find(id => {
    var _metricMeta;
    return ((_metricMeta = metricMeta(id)) === null || _metricMeta === void 0 ? void 0 : _metricMeta.aggregation) === 'distinct';
  });
  if (distinct) {
    return DISTINCT_UNIT[distinct] || 'visit';
  }
  if (!visitsRepeat(state, catalog)) {
    return null;
  }
  const metrics = state.metrics.map(id => catalog.metrics.find(m => m.id === id));
  return metrics.some(m => m && m.scope !== 'action') ? 'visit' : null;
}
function addsUp(state, catalog) {
  return overcountUnit(state, catalog) === null;
}
/** Whether one count or sum of the table adds up over its rows, whatever its other metrics do. */
function metricAddsUp(state, catalog, metric) {
  var _metricMeta2, _catalog$metrics$find;
  if (((_metricMeta2 = metricMeta(metric)) === null || _metricMeta2 === void 0 ? void 0 : _metricMeta2.aggregation) === 'distinct') {
    return false;
  }
  return !visitsRepeat(state, catalog) || ((_catalog$metrics$find = catalog.metrics.find(m => m.id === metric)) === null || _catalog$metrics$find === void 0 ? void 0 : _catalog$metrics$find.scope) === 'action';
}
/**
 * Whether a count of the table can add up to more than its Total across the pivot's values: a
 * distinct count, or a visit count under a pivot that a visit can have
 * several values of (an action dimension, or a time dimension read at the action time). Rates and
 * averages never add up and need no hint. The same rule as Additivity::addsUpAcross.
 */
function pivotOvercounts(state, catalog) {
  const pivot = catalog.dimensions.find(d => d.id === state.pivot);
  if (!pivot) {
    return false;
  }
  const dimensions = state.dimensions.map(id => catalog.dimensions.find(d => d.id === id));
  const metrics = state.metrics.map(id => catalog.metrics.find(m => m.id === id));
  const actionTable = pivot.scope === 'action' || dimensions.some(d => (d === null || d === void 0 ? void 0 : d.scope) === 'action') || metrics.some(m => (m === null || m === void 0 ? void 0 : m.scope) === 'action');
  const perAction = pivot.scope === 'action' || actionTable && pivot.group === 'time';
  return state.metrics.some(id => {
    const meta = metricMeta(id);
    if ((meta === null || meta === void 0 ? void 0 : meta.aggregation) === 'distinct') {
      return true;
    }
    if (meta && meta.aggregation !== 'sum') {
      return false;
    }
    const metric = catalog.metrics.find(m => m.id === id);
    return perAction && !!metric && metric.scope !== 'action';
  });
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/ResultTable.vue?vue&type=script&lang=ts























/* harmony default export */ var ResultTablevue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    DimensionHeading: DimensionHeading,
    DimensionValues: DimensionValues,
    FewVisitsNote: FewVisitsNote,
    RowMenu: RowMenu,
    SummaryRow: SummaryRow,
    TableScroller: TableScroller
  },
  props: {
    rows: {
      type: Array,
      required: true
    },
    state: {
      type: Object,
      required: true
    },
    catalog: {
      type: Object,
      required: true
    },
    /** how many dimensions the setup offers: a row can be broken down below that */
    maxDimensions: {
      type: Number,
      default: LIVE_LIMITS.dimensions
    },
    actionScope: {
      type: Boolean,
      required: true
    },
    currencySymbol: {
      type: String,
      required: true
    },
    /** Matomo's visits log is on for this site */
    visitsLogEnabled: {
      type: Boolean,
      default: false
    },
    /** it takes a row's segment beside the page's (Matomo 6) */
    visitsLogTakesRow: {
      type: Boolean,
      default: false
    },
    /** the metric the note of the grey values offers to add ('' = none) */
    visitsToAdd: {
      type: String,
      default: ''
    },
    /** why no row can be filtered or broken down here (an archived result); '' when rows can */
    filterBlocked: {
      type: String,
      default: ''
    },
    /** rows were cut (row limit reached or a number filter): the exact rest can be asked for */
    cut: {
      type: Boolean,
      default: false
    },
    /** the exact rest by metric id ("Others", on demand), null until calculated */
    others: {
      type: Object,
      default: null
    },
    othersState: {
      type: String,
      default: 'idle'
    },
    /** the table has a total row (from the start, so the rows do not move when it is there) */
    showTotal: {
      type: Boolean,
      default: false
    },
    /** the total by metric id, null until it is there */
    total: {
      type: Object,
      default: null
    },
    totalState: {
      type: String,
      default: 'idle'
    }
  },
  emits: ['sort', 'row-filter', 'row-breakdown', 'row-visits', 'others-calculate', 'total-calculate', 'full-values', 'add-visits'],
  data() {
    return {
      /** two dimensions: the first at its natural width while the table fits */
      roomy: true,
      /** the scroller's last width; a shrunk table tries again only when it widens */
      boxWidth: 0,
      /** the dimensions share one column, their own left no room for a number (crowdedAfter) */
      crowded: false,
      /** the headings of the number columns take several lines (wrapsAfter) */
      wraps: false,
      /** a shortened value is cut on screen (measureCut) */
      valuesCut: false,
      /** the link stays after shortening again (toggleFullValues) */
      holdCut: false,
      /** values opened by a click or tap, by valueCellKey (toggleValue) */
      openValues: {}
    };
  },
  mounted() {
    this.measureCut();
  },
  updated() {
    this.measureCut();
  },
  computed: {
    /**
     * the full values switch at the foot: offered while it is on and where a
     * dimension value is shortened
     */
    offersFullValues() {
      const keys = LABEL_COLUMNS.slice(0, this.state.dimensions.length);
      const shown = shownRows(this.dataRows, this.hosts);
      return this.state.fullValues || this.valuesCut && shown.some(row => keys.some(key => row[key] !== undefined && headAndTail(String(row[key]))[1] !== ''));
    },
    fullValuesLabel() {
      return Object(external_CoreHome_["translate"])(this.state.fullValues ? 'FeinwerkDataExploration_ShortenValues' : 'FeinwerkDataExploration_ShowFullValues');
    },
    /** "Others" only below a cut table whose rows add up */
    showOthers() {
      // the server may find no rest after all (a final answer without values): then no row
      const noRest = this.othersState === 'done' && !this.others;
      return this.cut && !noRest && addsUp(this.state, this.catalog);
    },
    /** the total row counts the rows a number condition hides: say so */
    totalsNote() {
      return this.showTotal && hasNumberCondition(this.state.filters);
    },
    /** what the total and the "Others" row share: the table's columns and formats */
    summaryLayout() {
      return {
        dimensionColumns: this.dimensionColumns,
        metricColumns: this.metricColumns,
        lastDimension: this.lastDimension,
        fitting: this.fitting,
        format: this.formatRest,
        mark: this.fewMark
      };
    },
    /** a rate in grey is in the table: the line below says what grey means */
    marksFewVisits() {
      const rows = [...this.dataRows];
      if (this.showTotal && this.total) {
        rows.push(this.total);
      }
      if (this.showOthers && this.others) {
        rows.push(this.others);
      }
      return hasFewVisits(rows, this.state.metrics, ['']);
    },
    /** the host all values of a URL dimension share, by label column (shown once in the heading) */
    hosts() {
      const hosts = sharedHosts(this.rows, this.state.dimensions);
      return this.joined ? joinedHosts(hosts, this.valueKeys) : hosts;
    },
    /** the rows as their cells show them (paths where the heading names the host) */
    shownRows() {
      return shownRows(this.rows, this.hosts);
    },
    /** the dimension columns that key an opened value (valueCellKey) */
    valueKeys() {
      return LABEL_COLUMNS.slice(0, this.state.dimensions.length);
    },
    /** on a phone the dimensions of a row share one column (joinsDimensions) */
    joined() {
      return this.crowded || joinsDimensions(this.boxWidth, this.state.dimensions.length);
    },
    cutEnds() {
      return cutAtEnd(onPhone(this.boxWidth), this.state.dimensions);
    },
    /** on a phone a heading's host may break, so it never sets the column's width */
    hostWraps() {
      return onPhone(this.boxWidth);
    },
    dimensionNames() {
      return this.state.dimensions.map(id => {
        var _this$catalog$dimensi;
        return ((_this$catalog$dimensi = this.catalog.dimensions.find(d => d.id === id)) === null || _this$catalog$dimensi === void 0 ? void 0 : _this$catalog$dimensi.name) || id;
      });
    },
    dimensionColumns() {
      return this.columns.filter(column => !column.isMetric);
    },
    metricColumns() {
      return this.columns.filter(column => column.isMetric);
    },
    /** why the rows can add up to more than the total, '' when they add up */
    overcountKey() {
      const unit = overcountUnit(this.state, this.catalog);
      if (!unit) {
        return '';
      }
      return unit === 'visitor' ? 'FeinwerkDataExploration_OvercountHintVisitor' : 'FeinwerkDataExploration_OvercountHintVisit';
    },
    columns() {
      const names = this.joined ? [joinedHeading(this.dimensionNames)] : this.dimensionNames.map(name => [name, '']);
      const lineHosts = headingHosts(this.hosts, this.valueKeys);
      const columns = names.map(([name, second], i) => ({
        key: LABEL_COLUMNS[i],
        label: name,
        second,
        host: this.joined ? lineHosts[0] : this.hosts[LABEL_COLUMNS[i]] || '',
        secondHost: this.joined ? lineHosts[1] : '',
        isMetric: false
      }));
      this.state.metrics.forEach(id => {
        const metric = this.catalog.metrics.find(m => m.id === id);
        const label = metric && this.actionScope && metric.nameInActionScope ? metric.nameInActionScope : (metric === null || metric === void 0 ? void 0 : metric.name) || id;
        columns.push({
          key: id,
          label,
          isMetric: true
        });
      });
      return columns;
    },
    /** the dimension columns only as wide as their values (all but the last) */
    fitting() {
      return fittingDimensions(this.shownRows, this.dimensionColumns.map(column => column.key), this.roomy && !mayCrowd(this.state.dimensions.length), this.state.fullValues);
    },
    /** long values of those columns shown on one line at their natural width */
    natural() {
      return naturalWidth(this.shownRows, this.dimensionColumns.map(column => column.key), this.roomy && !mayCrowd(this.state.dimensions.length), this.state.fullValues);
    },
    /** the key of the last dimension column: a line separates the dimensions from the metrics */
    lastDimension() {
      return this.dimensionColumns[this.dimensionColumns.length - 1].key;
    },
    /** what each count's bar is measured against: the column's largest value (not the sorting) */
    barMaxima() {
      const maxima = {};
      this.state.metrics.filter(id => hasShare(id)).forEach(id => {
        maxima[id] = barMaximum(this.dataRows, [id]);
      });
      return maxima;
    },
    /** the rows without a total row: one stays from a comparison until the new result arrives */
    dataRows() {
      return this.rows.filter(row => !row.fwde_total);
    },
    sortedRows() {
      if (!shouldSortClientSide(this.dataRows.length, this.state.limit, this.state.sort)) {
        return this.dataRows;
      }
      return sortByLabel(this.dataRows, this.state.sort, this.state.sortOrder, external_CoreHome_["Matomo"].language);
    },
    formatters() {
      return {
        number: v => external_CoreHome_["NumberFormatter"].formatNumber(v, 2, 0),
        percent: v => external_CoreHome_["NumberFormatter"].formatPercent(v, 2, 0),
        currency: v => external_CoreHome_["NumberFormatter"].formatCurrency(v, this.currencySymbol, 2, 2),
        duration: v => formatDuration(v)
      };
    }
  },
  watch: {
    // a new result tries the natural width again
    rows() {
      this.roomy = true;
      this.crowded = false;
      this.wraps = false;
      this.holdCut = false;
      this.openValues = {};
    },
    // other dimensions are measured anew
    'state.dimensions': function dimensionsChanged() {
      this.crowded = false;
    },
    // full values on or off: values opened one by one follow (shortened again)
    'state.fullValues': function fullValuesChanged() {
      this.wraps = false;
      this.openValues = {};
    }
  },
  methods: {
    /** a long value that a click shows in full (not while every value shows in full) */
    opensCell(row, key) {
      return !this.state.fullValues && this.cellKeys(key).some(part => opensOnClick(withoutHost(row[part], this.hosts[part])));
    },
    /** the values a dimension cell shows: its own, or on a phone every dimension of the row */
    cellKeys(key) {
      return this.joined ? this.valueKeys : [key];
    },
    titleText: titleText,
    cellTitle(row, key) {
      return titleText(this.cellKeys(key).map(part => String(row[part])).join(LABEL_JOIN));
    },
    /** what a heading sorts by: the joined one by joinedSortKey */
    sortKey(column) {
      return this.joined && !column.isMetric ? joinedSortKey(this.state.sort, this.valueKeys) : column.key;
    },
    sortLabel(column) {
      return this.joined && !column.isMetric ? this.dimensionNames[this.valueKeys.indexOf(this.sortKey(column))] : column.label;
    },
    onLayout(layout) {
      const {
        natural,
        crowded
      } = this;
      this.roomy = roomyAfter(this.roomy, natural, layout, this.boxWidth);
      const {
        length
      } = this.state.dimensions;
      this.crowded = crowdedAfter(crowded, length, layout, this.boxWidth);
      const isSettled = this.natural === natural && this.crowded === crowded;
      this.wraps = wrapsAfter(this.wraps, isSettled, layout, this.boxWidth);
      if (layout.width !== this.boxWidth) {
        this.holdCut = false;
      }
      this.boxWidth = layout.width;
      this.$nextTick(this.measureCut);
    },
    /**
     * one long value in full on a click or tap, shortened again on the next; not while
     * selecting text. A phone's joined cell opens (or shortens) every long value of its row.
     */
    toggleValue(row, key, event) {
      if (!this.opensCell(row, key) || selectingIn(event.currentTarget)) {
        return;
      }
      this.openValues = toggleOpened(this.openValues, row, this.valueKeys, this.cellKeys(key), shownRows([row], this.hosts)[0]);
      // only the scroller re-renders: look again whether another value is cut
      this.$nextTick(this.measureCut);
    },
    /**
     * whether a shortened value is cut on screen; measured after each
     * render and layout change, kept while the values show in full
     */
    measureCut() {
      if (this.state.fullValues || this.holdCut) {
        return;
      }
      const cut = anyValueCut(this.$el);
      if (cut !== this.valuesCut) {
        this.valuesCut = cut;
      }
    },
    /** back from full values the link stays where it was (focus) until the next measurement */
    toggleFullValues() {
      if (this.state.fullValues) {
        // keeps the focused link until the rows or the width change
        this.valuesCut = true;
        this.holdCut = true;
      }
      this.$emit('full-values', !this.state.fullValues);
    },
    /** the cell's bar behind a count or sum; null for rates, averages and empty values */
    barStyle(metricId, row) {
      if (!(metricId in this.barMaxima)) {
        return null;
      }
      const width = cellBarWidth(row[metricId], this.barMaxima[metricId]);
      return width === null ? null : {
        '--fwde-bar': `${width}%`
      };
    },
    rowLabel(row) {
      return LABEL_COLUMNS.filter(column => row[column] !== undefined).map(column => String(row[column])).join(LABEL_JOIN);
    },
    filterReason(row) {
      if (this.filterBlocked) {
        return this.filterBlocked;
      }
      return canFilterTo(row) ? '' : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_NoFilterForRow');
    },
    visitsReason(row) {
      const reason = visitsReason(row, this.visitsLogEnabled, this.visitsLogTakesRow);
      return reason ? Object(external_CoreHome_["translate"])(`FeinwerkDataExploration_${reason}`) : '';
    },
    translate: external_CoreHome_["translate"],
    rowCountKey: rowCountKey,
    formatNumber(value) {
      return external_CoreHome_["NumberFormatter"].formatNumber(value, 0, 0);
    },
    format(metricId, value) {
      return formatMetric(metricId, Number(value), this.formatters);
    },
    /** grey with the reason on hover when few visits are behind a rate */
    fewMark(metricId, row) {
      return fewVisitsMark(rateFewVisits(row, metricId), external_CoreHome_["translate"]);
    },
    /** a rate or average of an empty rest has no value: an empty cell, not "0 %" */
    formatRest(metricId, value) {
      return value === null || value === undefined ? '' : this.format(metricId, value);
    },
    ariaSort(key) {
      if (this.state.sort !== key) {
        return 'none';
      }
      return this.state.sortOrder === 'asc' ? 'ascending' : 'descending';
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ResultTable.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ResultTable.vue



ResultTablevue_type_script_lang_ts.render = ResultTablevue_type_template_id_5ac3b2e3_render

/* harmony default export */ var ResultTable = (ResultTablevue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/CompareTable.vue?vue&type=template&id=0f31ed0f

const CompareTablevue_type_template_id_0f31ed0f_hoisted_1 = {
  class: "fwde-table fwde-compare"
};
const CompareTablevue_type_template_id_0f31ed0f_hoisted_2 = ["colspan", "aria-sort"];
const CompareTablevue_type_template_id_0f31ed0f_hoisted_3 = ["title", "onClick"];
const CompareTablevue_type_template_id_0f31ed0f_hoisted_4 = {
  class: "fwde-table__menu",
  rowspan: "2"
};
const CompareTablevue_type_template_id_0f31ed0f_hoisted_5 = {
  class: "fwde-visually-hidden"
};
const CompareTablevue_type_template_id_0f31ed0f_hoisted_6 = ["title"];
const CompareTablevue_type_template_id_0f31ed0f_hoisted_7 = ["data-name"];
const CompareTablevue_type_template_id_0f31ed0f_hoisted_8 = {
  class: "fwde-compare__segment"
};
const CompareTablevue_type_template_id_0f31ed0f_hoisted_9 = {
  key: 0
};
const CompareTablevue_type_template_id_0f31ed0f_hoisted_10 = {
  key: 0,
  class: "fwde-compare__period"
};
const CompareTablevue_type_template_id_0f31ed0f_hoisted_11 = {
  class: "fwde-compare__word"
};
const CompareTablevue_type_template_id_0f31ed0f_hoisted_12 = ["aria-label", "title"];
const CompareTablevue_type_template_id_0f31ed0f_hoisted_13 = {
  key: 0,
  class: "fwde-compare__total"
};
const CompareTablevue_type_template_id_0f31ed0f_hoisted_14 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", {
  class: "fwde-table__menu"
}, null, -1);
const CompareTablevue_type_template_id_0f31ed0f_hoisted_15 = ["title", "onClick"];
const CompareTablevue_type_template_id_0f31ed0f_hoisted_16 = {
  class: "fwde-table__menu"
};
const CompareTablevue_type_template_id_0f31ed0f_hoisted_17 = {
  key: 0,
  class: "fwde-table__overcount"
};
const CompareTablevue_type_template_id_0f31ed0f_hoisted_18 = {
  key: 1,
  class: "fwde-table__overcount fwde-table__totals-note"
};
const CompareTablevue_type_template_id_0f31ed0f_hoisted_19 = {
  ref: "footer",
  class: "fwde-table__footer",
  tabindex: "-1"
};
const CompareTablevue_type_template_id_0f31ed0f_hoisted_20 = {
  key: 3,
  class: "fwde-table__limit"
};
function CompareTablevue_type_template_id_0f31ed0f_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_DimensionHeading = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("DimensionHeading");
  const _component_DimensionValues = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("DimensionValues");
  const _component_RowMenu = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("RowMenu");
  const _component_TableScroller = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("TableScroller");
  const _component_FewVisitsNote = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("FewVisitsNote");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", CompareTablevue_type_template_id_0f31ed0f_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_TableScroller, {
    onLayout: _ctx.onLayout
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("table", {
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["dataTable fwde-table__table fwde-compare__table", {
        'fwde-table__table--natural': _ctx.natural,
        'fwde-table__table--full': _ctx.state.fullValues,
        'fwde-table__table--joined': _ctx.joined,
        'fwde-table__table--crowded': _ctx.crowded && !_ctx.hostWraps,
        'fwde-table__table--wraps': _ctx.wraps && !_ctx.hostWraps,
        'fwde-table__table--phone': _ctx.hostWraps
      }])
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("thead", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("tr", null, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.dimensionColumns, dimension => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("th", {
        key: dimension.key,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
          label: true,
          'fwde-table__dimension': true,
          'fwde-table__dimension-last': dimension.key === _ctx.lastDimension,
          'fwde-table__dimension--fit': _ctx.fitting.includes(dimension.key),
          'fwde-table__joined': _ctx.joined
        }),
        rowspan: "2"
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_DimensionHeading, {
        label: dimension.label,
        second: dimension.second,
        host: dimension.host,
        "second-host": dimension.secondHost,
        wraps: _ctx.hostWraps
      }, null, 8, ["label", "second", "host", "second-host", "wraps"])], 2);
    }), 128)), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.metricColumns, metric => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("th", {
        key: metric.key,
        colspan: _ctx.columns.length,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
          'fwde-compare__group': true,
          sortable: true,
          columnSorted: _ctx.state.sort === metric.key
        }),
        "aria-sort": _ctx.ariaSort(metric.key)
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
        type: "button",
        class: "fwde-table__sort",
        title: _ctx.titleText(_ctx.translate('FeinwerkDataExploration_SortBy', metric.label)),
        onClick: $event => _ctx.$emit('sort', metric.key)
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(metric.label), 1), _ctx.state.sort === metric.key ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
        key: 0,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(`sortIcon ${_ctx.state.sortOrder}`),
        "aria-hidden": "true"
      }, null, 2)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 8, CompareTablevue_type_template_id_0f31ed0f_hoisted_3)], 10, CompareTablevue_type_template_id_0f31ed0f_hoisted_2);
    }), 128)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", CompareTablevue_type_template_id_0f31ed0f_hoisted_4, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", CompareTablevue_type_template_id_0f31ed0f_hoisted_5, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_RowActions')), 1)])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("tr", null, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.metricColumns, metric => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: metric.key
      }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.columns, (column, n) => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("th", {
          key: `${metric.key}-${n}`,
          class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
            'fwde-table__number': true,
            'fwde-compare__column': true,
            'fwde-compare__group-start': n === 0
          }),
          title: _ctx.titleText(column.title)
        }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
          class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(_ctx.dotClasses(n)),
          "data-name": _ctx.dotName(n),
          "aria-hidden": "true"
        }, null, 10, CompareTablevue_type_template_id_0f31ed0f_hoisted_7), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", CompareTablevue_type_template_id_0f31ed0f_hoisted_8, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.segmentParts(column), (part, p) => {
          return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
            key: p
          }, [p > 0 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("wbr", CompareTablevue_type_template_id_0f31ed0f_hoisted_9)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part), 1)], 64);
        }), 128))]), column.periodTitle ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", CompareTablevue_type_template_id_0f31ed0f_hoisted_10, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(column.periodTitle.split(/\s+/), (word, w) => {
          return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
            key: w
          }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(w > 0 ? ' ' : ''), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", CompareTablevue_type_template_id_0f31ed0f_hoisted_11, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(word), 1)], 64);
        }), 128))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.columnWarnings[n] ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
          key: 1,
          class: "fwde-compare__rawmark icon-warning",
          role: "img",
          "aria-label": _ctx.translate('FeinwerkDataExploration_RawCoverageColumnMark'),
          title: _ctx.columnWarnings[n]
        }, null, 8, CompareTablevue_type_template_id_0f31ed0f_hoisted_12)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 10, CompareTablevue_type_template_id_0f31ed0f_hoisted_6);
      }), 128))], 64);
    }), 128))])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("tbody", null, [_ctx.total ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("tr", CompareTablevue_type_template_id_0f31ed0f_hoisted_13, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.dimensionColumns, dimension => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", {
        key: dimension.key,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
          label: true,
          'fwde-table__label': true,
          'fwde-table__dimension': true,
          'fwde-table__dimension-last': dimension.key === _ctx.lastDimension,
          'fwde-table__dimension--fit': _ctx.fitting.includes(dimension.key)
        })
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(dimension.key === 'label' ? _ctx.total.label : ''), 3);
    }), 128)), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.metricColumns, metric => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: metric.key
      }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.columns, (column, n) => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", Object(external_commonjs_vue_commonjs2_vue_root_Vue_["mergeProps"])({
          key: `${metric.key}-${n}`,
          class: {
            'fwde-table__number': true,
            'fwde-compare__cell': true,
            'fwde-compare__group-start': n === 0
          }
        }, _ctx.columnErrors[n] ? {} : _ctx.fewMark(_ctx.total, metric.key, n)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.columnErrors[n] ? '' : _ctx.value(_ctx.total, metric.key, n)), 17);
      }), 128))], 64);
    }), 128)), CompareTablevue_type_template_id_0f31ed0f_hoisted_14])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.sortedRows, (row, index) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("tr", {
        key: index
      }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.dimensionColumns, dimension => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", {
          key: dimension.key,
          class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
            label: true,
            'fwde-table__label': true,
            'fwde-table__dimension': true,
            'fwde-table__dimension-last': dimension.key === _ctx.lastDimension,
            'fwde-table__dimension--fit': _ctx.fitting.includes(dimension.key),
            'fwde-table__dimension--opens': _ctx.opensCell(row, dimension.key),
            'fwde-table__joined': _ctx.joined
          }),
          title: _ctx.cellTitle(row, dimension.key),
          onClick: $event => _ctx.toggleValue(row, dimension.key, $event)
        }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_DimensionValues, {
          row: row,
          keys: _ctx.cellKeys(dimension.key),
          "value-keys": _ctx.valueKeys,
          "full-values": _ctx.state.fullValues,
          opened: _ctx.openValues,
          hosts: _ctx.hosts,
          "cut-ends": _ctx.cutEnds
        }, null, 8, ["row", "keys", "value-keys", "full-values", "opened", "hosts", "cut-ends"])], 10, CompareTablevue_type_template_id_0f31ed0f_hoisted_15);
      }), 128)), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.metricColumns, metric => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
          key: metric.key
        }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.columns, (column, n) => {
          return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", {
            key: `${metric.key}-${n}`,
            class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
              'fwde-table__number': true,
              'fwde-compare__cell': true,
              'fwde-compare__group-start': n === 0,
              'fwde-cellbar': _ctx.barStyle(row, metric.key, n) !== null
            }),
            style: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeStyle"])(_ctx.barStyle(row, metric.key, n) || undefined)
          }, [!_ctx.columnErrors[n] ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
            key: 0
          }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", Object(external_commonjs_vue_commonjs2_vue_root_Vue_["mergeProps"])({
            class: "fwde-compare__value"
          }, _ctx.fewMark(row, metric.key, n)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.value(row, metric.key, n)), 17), _ctx.extra(row, metric.key, column, n) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", Object(external_commonjs_vue_commonjs2_vue_root_Vue_["mergeProps"])({
            key: 0,
            class: "fwde-compare__extra"
          }, _ctx.fewChangeMark(row, metric.key, n)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.extra(row, metric.key, column, n)), 17)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 6);
        }), 128))], 64);
      }), 128)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", CompareTablevue_type_template_id_0f31ed0f_hoisted_16, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_RowMenu, {
        label: _ctx.rowLabel(row),
        "can-break-down": _ctx.state.dimensions.length < _ctx.maxDimensions,
        "visits-reason": _ctx.visitsReason(row),
        "filter-reason": _ctx.filterReason(row),
        onFilter: $event => _ctx.$emit('row-filter', row),
        onBreakdown: $event => _ctx.$emit('row-breakdown', row),
        onVisits: $event => _ctx.$emit('row-visits', row)
      }, null, 8, ["label", "can-break-down", "visits-reason", "filter-reason", "onFilter", "onBreakdown", "onVisits"])])]);
    }), 128))])], 2)]),
    _: 1
  }, 8, ["onLayout"]), _ctx.overcountKey ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", CompareTablevue_type_template_id_0f31ed0f_hoisted_17, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.overcountKey)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.totalsNote ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", CompareTablevue_type_template_id_0f31ed0f_hoisted_18, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_TotalsNumberConditions')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.showsFewNote ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_FewVisitsNote, {
    key: 2,
    "visits-to-add": _ctx.visitsToAdd,
    onAdd: _cache[0] || (_cache[0] = $event => _ctx.$emit('add-visits'))
  }, null, 8, ["visits-to-add"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", CompareTablevue_type_template_id_0f31ed0f_hoisted_19, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.rowCountKey(_ctx.dataRows.length), _ctx.formatNumber(_ctx.dataRows.length))) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.$slots.limit ? ',' : '') + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderSlot"])(_ctx.$slots, "limit"), _ctx.offersFullValues ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 0,
    type: "button",
    class: "fwde-table__full",
    onClick: _cache[1] || (_cache[1] = (...args) => _ctx.toggleFullValues && _ctx.toggleFullValues(...args))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.fullValuesLabel), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 512), _ctx.dataRows.length >= _ctx.state.limit ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", CompareTablevue_type_template_id_0f31ed0f_hoisted_20, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_LimitReached')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/CompareTable.vue?vue&type=template&id=0f31ed0f

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/CompareTable.vue?vue&type=script&lang=ts























/** colours of the column dots: the plugin's series; Matomo's comparison colour wins */
const SERIES_COLOURS = 10;
/**
 * The free-form table while comparing: one column group per metric, one
 * column per comparison, the total row first; counts and sums with their share and a bar, period
 * columns with the change of the page's period against them.
 */
/* harmony default export */ var CompareTablevue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    DimensionHeading: DimensionHeading,
    DimensionValues: DimensionValues,
    FewVisitsNote: FewVisitsNote,
    RowMenu: RowMenu,
    TableScroller: TableScroller
  },
  props: {
    /** the total row (fwde_total) first, then the own rows */
    rows: {
      type: Array,
      required: true
    },
    state: {
      type: Object,
      required: true
    },
    catalog: {
      type: Object,
      required: true
    },
    /** how many dimensions the setup offers: a row can be broken down below that */
    maxDimensions: {
      type: Number,
      default: LIVE_LIMITS.dimensions
    },
    columns: {
      type: Array,
      required: true
    },
    /** by column index: the message of a column that could not be computed */
    columnErrors: {
      type: Object,
      default: () => ({})
    },
    /** by comparison column index: the raw data warning of the column's period */
    columnWarnings: {
      type: Object,
      default: () => ({})
    },
    actionScope: {
      type: Boolean,
      required: true
    },
    currencySymbol: {
      type: String,
      required: true
    },
    visitsLogEnabled: {
      type: Boolean,
      default: false
    },
    /** it takes a row's segment beside the page's (Matomo 6) */
    visitsLogTakesRow: {
      type: Boolean,
      default: false
    },
    /** the metric the note of the grey values offers to add ('' = none) */
    visitsToAdd: {
      type: String,
      default: ''
    }
  },
  emits: ['sort', 'row-filter', 'row-breakdown', 'row-visits', 'full-values', 'add-visits'],
  data() {
    return {
      /** two dimensions: the first at its natural width while the table fits */
      roomy: true,
      /** the scroller's last width; a shrunk table tries again only when it widens */
      boxWidth: 0,
      /** the dimensions share one column, their own left no room for a number (crowdedAfter) */
      crowded: false,
      /** the headings of the number columns take several lines (wrapsAfter), not on a phone */
      wraps: false,
      /** a shortened value is cut on screen (measureCut) */
      valuesCut: false,
      /** the link stays after shortening again (toggleFullValues) */
      holdCut: false,
      /** values opened by a click or tap, by valueCellKey (toggleValue) */
      openValues: {},
      /** the line on grey values stood there last */
      fewNoted: false
    };
  },
  mounted() {
    this.measureCut();
  },
  updated() {
    this.measureCut();
  },
  computed: {
    /**
     * the full values switch at the foot: offered while it is on and where a
     * dimension value is shortened
     */
    offersFullValues() {
      const keys = LABEL_COLUMNS.slice(0, this.state.dimensions.length);
      const shown = shownRows(this.dataRows, this.hosts);
      return this.state.fullValues || this.valuesCut && shown.some(row => keys.some(key => row[key] !== undefined && headAndTail(String(row[key]))[1] !== ''));
    },
    fullValuesLabel() {
      return Object(external_CoreHome_["translate"])(this.state.fullValues ? 'FeinwerkDataExploration_ShortenValues' : 'FeinwerkDataExploration_ShowFullValues');
    },
    /** why the rows can add up to more than the total, '' when they add up */
    overcountKey() {
      const unit = overcountUnit(this.state, this.catalog);
      if (!unit) {
        return '';
      }
      return unit === 'visitor' ? 'FeinwerkDataExploration_OvercountHintVisitor' : 'FeinwerkDataExploration_OvercountHintVisit';
    },
    /** the host all values of a URL dimension share, by label column (shown once in the heading) */
    hosts() {
      const hosts = sharedHosts(this.rows, this.state.dimensions);
      return this.joined ? joinedHosts(hosts, this.valueKeys) : hosts;
    },
    /** the rows as their cells show them (paths where the heading names the host) */
    shownRows() {
      return shownRows(this.rows, this.hosts);
    },
    /** the dimension columns that key an opened value (valueCellKey) */
    valueKeys() {
      return LABEL_COLUMNS.slice(0, this.state.dimensions.length);
    },
    /** on a phone the dimensions of a row share one column (joinsDimensions) */
    joined() {
      return this.crowded || joinsDimensions(this.boxWidth, this.state.dimensions.length);
    },
    cutEnds() {
      return cutAtEnd(onPhone(this.boxWidth), this.state.dimensions);
    },
    /** on a phone a heading's host may break, so it never sets the column's width */
    hostWraps() {
      return onPhone(this.boxWidth);
    },
    dimensionColumns() {
      const name = id => {
        var _this$catalog$dimensi;
        return ((_this$catalog$dimensi = this.catalog.dimensions.find(d => d.id === id)) === null || _this$catalog$dimensi === void 0 ? void 0 : _this$catalog$dimensi.name) || id;
      };
      const names = this.state.dimensions.map(name);
      const lineHosts = headingHosts(this.hosts, this.valueKeys);
      return (this.joined ? [joinedHeading(names)] : names.map(label => [label, ''])).map(([label, second], i) => ({
        key: LABEL_COLUMNS[i],
        label,
        second,
        host: this.joined ? lineHosts[0] : this.hosts[LABEL_COLUMNS[i]] || '',
        secondHost: this.joined ? lineHosts[1] : ''
      }));
    },
    metricColumns() {
      return this.state.metrics.map(id => {
        const metric = this.catalog.metrics.find(m => m.id === id);
        const label = metric && this.actionScope && metric.nameInActionScope ? metric.nameInActionScope : (metric === null || metric === void 0 ? void 0 : metric.name) || id;
        return {
          key: id,
          label
        };
      });
    },
    lastDimension() {
      return this.dimensionColumns[this.dimensionColumns.length - 1].key;
    },
    /** the dimension columns only as wide as their values (all but the last) */
    fitting() {
      return fittingDimensions(this.shownRows, this.dimensionColumns.map(column => column.key), this.roomy && !mayCrowd(this.state.dimensions.length), this.state.fullValues);
    },
    /** long values of those columns shown on one line at their natural width */
    natural() {
      return naturalWidth(this.shownRows, this.dimensionColumns.map(column => column.key), this.roomy && !mayCrowd(this.state.dimensions.length), this.state.fullValues);
    },
    /**
     * What each count's bars are measured against: the metric's largest value in all its columns,
     * so a smaller segment shows smaller bars (sorting does not change it).
     */
    barMaxima() {
      const maxima = {};
      this.state.metrics.filter(id => hasShare(id)).forEach(id => {
        maxima[id] = barMaximum(this.rows, this.columns.map((_, n) => valueKey(id, n)));
      });
      return maxima;
    },
    total() {
      return this.rows.find(row => row.fwde_total) || null;
    },
    /** a rate or change in grey is in the table: the line below says what grey means */
    marksFewVisits() {
      const suffixes = this.columns.map((column, n) => n === 0 ? '' : `__c${n}`).filter((suffix, n) => !this.columnErrors[n]);
      // the total row shows no changes
      return hasFewVisits(this.dataRows, this.state.metrics, suffixes) || this.total !== null && suffixes.some(suffix => this.state.metrics.some(metric => rateFewVisits(this.total, metric, suffix) !== null));
    },
    /** a compared column is still to come (they load one after another, after the own one) */
    columnsLoading() {
      return this.columns.some((column, n) => n > 0 && !this.columnErrors[n] && !this.rows.some(row => this.state.metrics.some(id => valueKey(id, n) in row)));
    },
    /** the line, which stays while the columns load again: it holds the focus of its own link */
    showsFewNote() {
      return this.marksFewVisits || this.fewNoted && this.columnsLoading;
    },
    /** the total row and the shares count the rows a number condition hides: say so */
    totalsNote() {
      return this.total !== null && hasNumberCondition(this.state.filters);
    },
    dataRows() {
      return this.rows.filter(row => !row.fwde_total);
    },
    sortedRows() {
      if (!shouldSortClientSide(this.dataRows.length, this.state.limit, this.state.sort)) {
        return this.dataRows;
      }
      return sortByLabel(this.dataRows, this.state.sort, this.state.sortOrder, external_CoreHome_["Matomo"].language);
    },
    formatters() {
      return {
        number: v => external_CoreHome_["NumberFormatter"].formatNumber(v, 2, 0),
        percent: v => external_CoreHome_["NumberFormatter"].formatPercent(v, 2, 0),
        currency: v => external_CoreHome_["NumberFormatter"].formatCurrency(v, this.currencySymbol, 2, 2),
        duration: v => formatDuration(v)
      };
    }
  },
  watch: {
    // a new result tries the natural width again
    rows() {
      this.roomy = true;
      this.crowded = false;
      this.wraps = false;
      this.holdCut = false;
      this.openValues = {};
    },
    // other dimensions are measured anew
    'state.dimensions': function dimensionsChanged() {
      this.crowded = false;
    },
    // full values on or off: values opened one by one follow (shortened again)
    'state.fullValues': function fullValuesChanged() {
      this.wraps = false;
      this.openValues = {};
    },
    showsFewNote: {
      immediate: true,
      handler(shown) {
        var _document$activeEleme;
        this.fewNoted = shown;
        // the line goes, for example because a column failed: its focus goes on to the line below
        if (!shown && (_document$activeEleme = document.activeElement) !== null && _document$activeEleme !== void 0 && _document$activeEleme.closest('.fwde-table__few-note')) {
          this.$nextTick(() => {
            const footer = this.$refs.footer;
            if (footer) {
              footer.focus({
                preventScroll: true
              });
            }
          });
        }
      }
    }
  },
  methods: {
    segmentParts: segmentParts,
    /** a long value that a click shows in full (not while every value shows in full) */
    opensCell(row, key) {
      return !this.state.fullValues && this.cellKeys(key).some(part => opensOnClick(withoutHost(row[part], this.hosts[part])));
    },
    /** the values a dimension cell shows: its own, or on a phone every dimension of the row */
    cellKeys(key) {
      return this.joined ? this.valueKeys : [key];
    },
    titleText: titleText,
    cellTitle(row, key) {
      return titleText(this.cellKeys(key).map(part => String(row[part])).join(LABEL_JOIN));
    },
    onLayout(layout) {
      const {
        natural,
        crowded
      } = this;
      this.roomy = roomyAfter(this.roomy, natural, layout, this.boxWidth);
      const {
        length
      } = this.state.dimensions;
      this.crowded = crowdedAfter(crowded, length, layout, this.boxWidth);
      const isSettled = this.natural === natural && this.crowded === crowded;
      this.wraps = wrapsAfter(this.wraps, isSettled, layout, this.boxWidth);
      if (layout.width !== this.boxWidth) {
        this.holdCut = false;
      }
      this.boxWidth = layout.width;
      this.$nextTick(this.measureCut);
    },
    translate: external_CoreHome_["translate"],
    rowCountKey: rowCountKey,
    formatNumber(value) {
      return external_CoreHome_["NumberFormatter"].formatNumber(value, 0, 0);
    },
    value(row, metric, n) {
      const raw = row[valueKey(metric, n)];
      if (raw === null || raw === undefined || raw === '') {
        return '';
      }
      return formatMetric(metric, Number(raw), this.formatters);
    },
    /** grey with the reason on hover when few visits are behind a rate */
    fewMark(row, metric, n) {
      return fewVisitsMark(rateFewVisits(row, metric, n === 0 ? '' : `__c${n}`), external_CoreHome_["translate"]);
    },
    /** the same for a change: the visits it rests on (changeFewVisits) */
    fewChangeMark(row, metric, n) {
      return fewVisitsMark(changeFewVisits(row, metric, n), external_CoreHome_["translate"]);
    },
    /** a column of another period shows the change against it, every other one its shares */
    isChange(column) {
      return column.kind === 'period' || column.kind === 'both';
    },
    /** the share (own and segment columns, counts and sums) or the change (period columns) */
    extra(row, metric, column, n) {
      if (this.isChange(column)) {
        const change = row[changeKey(metric, n)];
        if (change === null || change === undefined) {
          return '';
        }
        const formatted = external_CoreHome_["NumberFormatter"].formatPercent(Number(change), 1, 0);
        return Number(change) > 0 ? `+${formatted}` : formatted;
      }
      const share = row[shareKey(metric, n)];
      if (!hasShare(metric) || share === null || share === undefined) {
        return '';
      }
      return external_CoreHome_["NumberFormatter"].formatPercent(Number(share), 1, 0);
    },
    /**
     * one long value in full on a click or tap, shortened again on the next; not while
     * selecting text. A phone's joined cell opens (or shortens) every long value of its row.
     */
    toggleValue(row, key, event) {
      if (!this.opensCell(row, key) || selectingIn(event.currentTarget)) {
        return;
      }
      this.openValues = toggleOpened(this.openValues, row, this.valueKeys, this.cellKeys(key), shownRows([row], this.hosts)[0]);
      // only the scroller re-renders: look again whether another value is cut
      this.$nextTick(this.measureCut);
    },
    /**
     * whether a shortened value is cut on screen; measured after each
     * render and layout change, kept while the values show in full
     */
    measureCut() {
      if (this.state.fullValues || this.holdCut) {
        return;
      }
      const cut = anyValueCut(this.$el);
      if (cut !== this.valuesCut) {
        this.valuesCut = cut;
      }
    },
    /** back from full values the link stays where it was (focus) until the next measurement */
    toggleFullValues() {
      if (this.state.fullValues) {
        // keeps the focused link until the rows or the width change
        this.valuesCut = true;
        this.holdCut = true;
      }
      this.$emit('full-values', !this.state.fullValues);
    },
    /** the cell's bar behind a count or sum of a column that has values; null otherwise */
    barStyle(row, metric, n) {
      if (this.columnErrors[n] || row.fwde_total || !(metric in this.barMaxima)) {
        return null;
      }
      const width = cellBarWidth(row[valueKey(metric, n)], this.barMaxima[metric]);
      return width === null ? null : {
        '--fwde-bar': `${width}%`
      };
    },
    /** the dot of a column in Matomo's comparison colour (its comparison box, the trend's lines) */
    dotClasses(n) {
      return ['fwde-compare__dot', 'fwde-chart__series', `fwde-chart__series-${n % SERIES_COLOURS + 1}`, 'comparison-series-color'];
    },
    dotName(n) {
      return external_CoreHome_["ComparisonsStoreInstance"].getSeriesColorName(n, 0);
    },
    rowLabel(row) {
      return LABEL_COLUMNS.filter(column => row[column] !== undefined).map(column => String(row[column])).join(LABEL_JOIN);
    },
    filterReason(row) {
      return canFilterTo(row) ? '' : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_NoFilterForRow');
    },
    visitsReason(row) {
      const reason = visitsReason(row, this.visitsLogEnabled, this.visitsLogTakesRow);
      return reason ? Object(external_CoreHome_["translate"])(`FeinwerkDataExploration_${reason}`) : '';
    },
    ariaSort(key) {
      if (this.state.sort !== key) {
        return 'none';
      }
      return this.state.sortOrder === 'asc' ? 'ascending' : 'descending';
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/CompareTable.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/CompareTable.vue



CompareTablevue_type_script_lang_ts.render = CompareTablevue_type_template_id_0f31ed0f_render

/* harmony default export */ var CompareTable = (CompareTablevue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/PivotTable.vue?vue&type=template&id=51a9cdce

const PivotTablevue_type_template_id_51a9cdce_hoisted_1 = {
  class: "fwde-table fwde-compare fwde-pivot"
};
const PivotTablevue_type_template_id_51a9cdce_hoisted_2 = ["aria-sort"];
const PivotTablevue_type_template_id_51a9cdce_hoisted_3 = ["title", "onClick"];
const PivotTablevue_type_template_id_51a9cdce_hoisted_4 = ["colspan", "title"];
const PivotTablevue_type_template_id_51a9cdce_hoisted_5 = {
  key: 0
};
const PivotTablevue_type_template_id_51a9cdce_hoisted_6 = {
  class: "fwde-table__menu",
  rowspan: "2"
};
const PivotTablevue_type_template_id_51a9cdce_hoisted_7 = {
  class: "fwde-visually-hidden"
};
const PivotTablevue_type_template_id_51a9cdce_hoisted_8 = ["aria-sort"];
const PivotTablevue_type_template_id_51a9cdce_hoisted_9 = ["title", "onClick"];
const PivotTablevue_type_template_id_51a9cdce_hoisted_10 = {
  key: 1
};
const PivotTablevue_type_template_id_51a9cdce_hoisted_11 = {
  key: 0,
  class: "fwde-compare__total"
};
const PivotTablevue_type_template_id_51a9cdce_hoisted_12 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", {
  class: "fwde-table__menu"
}, null, -1);
const PivotTablevue_type_template_id_51a9cdce_hoisted_13 = ["title", "onClick"];
const PivotTablevue_type_template_id_51a9cdce_hoisted_14 = {
  class: "fwde-table__menu"
};
const PivotTablevue_type_template_id_51a9cdce_hoisted_15 = {
  key: 0,
  class: "fwde-table__overcount"
};
const PivotTablevue_type_template_id_51a9cdce_hoisted_16 = {
  key: 1,
  class: "fwde-table__overcount fwde-pivot__overcount"
};
const PivotTablevue_type_template_id_51a9cdce_hoisted_17 = {
  key: 2,
  class: "fwde-table__overcount fwde-table__totals-note"
};
const PivotTablevue_type_template_id_51a9cdce_hoisted_18 = {
  class: "fwde-table__footer"
};
const PivotTablevue_type_template_id_51a9cdce_hoisted_19 = {
  key: 4,
  class: "fwde-table__limit"
};
function PivotTablevue_type_template_id_51a9cdce_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_DimensionHeading = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("DimensionHeading");
  const _component_DimensionValues = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("DimensionValues");
  const _component_RowMenu = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("RowMenu");
  const _component_TableScroller = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("TableScroller");
  const _component_FewVisitsNote = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("FewVisitsNote");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", PivotTablevue_type_template_id_51a9cdce_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_TableScroller, {
    onLayout: _ctx.onLayout
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("table", {
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["dataTable fwde-table__table fwde-compare__table", {
        'fwde-table__table--full': _ctx.state.fullValues,
        'fwde-table__table--joined': _ctx.joined,
        'fwde-table__table--crowded': _ctx.crowded && !_ctx.hostWraps,
        'fwde-table__table--wraps': _ctx.wraps
      }])
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("thead", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("tr", null, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.dimensionColumns, dimension => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("th", {
        key: dimension.key,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
          label: true,
          sortable: true,
          columnSorted: _ctx.state.sort === _ctx.sortKey(dimension.key),
          'fwde-table__dimension': true,
          'fwde-table__dimension-last': dimension.key === _ctx.lastDimension,
          'fwde-table__dimension--fit': _ctx.fitting.includes(dimension.key),
          'fwde-table__joined': _ctx.joined
        }),
        "aria-sort": _ctx.ariaSort(_ctx.sortKey(dimension.key)),
        rowspan: "2"
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
        type: "button",
        class: "fwde-table__sort",
        title: _ctx.titleText(_ctx.translate('FeinwerkDataExploration_SortBy', _ctx.sortLabel(dimension))),
        onClick: $event => _ctx.$emit('sort', _ctx.sortKey(dimension.key))
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_DimensionHeading, {
        label: dimension.label,
        second: dimension.second,
        host: dimension.host,
        "second-host": dimension.secondHost,
        wraps: _ctx.hostWraps
      }, null, 8, ["label", "second", "host", "second-host", "wraps"]), _ctx.state.sort === _ctx.sortKey(dimension.key) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
        key: 0,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(`sortIcon ${_ctx.state.sortOrder}`),
        "aria-hidden": "true"
      }, null, 2)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 8, PivotTablevue_type_template_id_51a9cdce_hoisted_3)], 10, PivotTablevue_type_template_id_51a9cdce_hoisted_2);
    }), 128)), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.groups, group => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("th", {
        key: group.key,
        colspan: group.metrics.length,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
          'fwde-compare__group': true,
          'fwde-pivot__group': true,
          'fwde-pivot__group--total': group.key === 'total',
          'fwde-pivot__group--long': _ctx.isLong(group.title)
        }),
        title: _ctx.titleText(group.title)
      }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.state.fullValues ? _ctx.fullValueParts(group.title) : [group.title], (part, p) => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
          key: p
        }, [p > 0 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("wbr", PivotTablevue_type_template_id_51a9cdce_hoisted_5)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part), 1)], 64);
      }), 128))], 10, PivotTablevue_type_template_id_51a9cdce_hoisted_4);
    }), 128)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", PivotTablevue_type_template_id_51a9cdce_hoisted_6, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", PivotTablevue_type_template_id_51a9cdce_hoisted_7, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_RowActions')), 1)])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("tr", null, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.groups, group => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: group.key
      }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(group.metrics, (metric, m) => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("th", {
          key: `${group.key}-${metric.id}`,
          class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
            'fwde-table__number': true,
            'fwde-compare__column': true,
            'fwde-compare__group-start': m === 0,
            sortable: group.key === 'total',
            columnSorted: group.key === 'total' && _ctx.state.sort === metric.id
          }),
          "aria-sort": group.key === 'total' ? _ctx.ariaSort(metric.id) : undefined
        }, [group.key === 'total' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
          key: 0,
          type: "button",
          class: "fwde-table__sort",
          title: _ctx.titleText(_ctx.translate('FeinwerkDataExploration_SortBy', metric.label)),
          onClick: $event => _ctx.$emit('sort', metric.id)
        }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(metric.label), 1), _ctx.state.sort === metric.id ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
          key: 0,
          class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(`sortIcon ${_ctx.state.sortOrder}`),
          "aria-hidden": "true"
        }, null, 2)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 8, PivotTablevue_type_template_id_51a9cdce_hoisted_9)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", PivotTablevue_type_template_id_51a9cdce_hoisted_10, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(metric.label), 1))], 10, PivotTablevue_type_template_id_51a9cdce_hoisted_8);
      }), 128))], 64);
    }), 128))])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("tbody", null, [_ctx.pivot.total ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("tr", PivotTablevue_type_template_id_51a9cdce_hoisted_11, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.dimensionColumns, dimension => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", {
        key: dimension.key,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
          label: true,
          'fwde-table__label': true,
          'fwde-table__dimension': true,
          'fwde-table__dimension-last': dimension.key === _ctx.lastDimension,
          'fwde-table__dimension--fit': _ctx.fitting.includes(dimension.key)
        })
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(dimension.key === 'label' ? _ctx.pivot.total.label : ''), 3);
    }), 128)), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.groups, group => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: group.key
      }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(group.metrics, (metric, m) => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", Object(external_commonjs_vue_commonjs2_vue_root_Vue_["mergeProps"])({
          key: `${group.key}-${metric.id}`,
          class: {
            'fwde-table__number': true,
            'fwde-compare__cell': true,
            'fwde-pivot__cell': true,
            'fwde-compare__group-start': m === 0
          }
        }, _ctx.fewMark(_ctx.pivot.total, group.key, metric.id)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.format(metric.id, _ctx.pivot.total[_ctx.cellKey(group.key, metric.id)])), 17);
      }), 128))], 64);
    }), 128)), PivotTablevue_type_template_id_51a9cdce_hoisted_12])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.sortedRows, (row, index) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("tr", {
        key: index
      }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.dimensionColumns, dimension => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", {
          key: dimension.key,
          class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
            label: true,
            'fwde-table__label': true,
            'fwde-table__dimension': true,
            'fwde-table__dimension-last': dimension.key === _ctx.lastDimension,
            'fwde-table__dimension--fit': _ctx.fitting.includes(dimension.key),
            'fwde-table__dimension--opens': _ctx.opensCell(row, dimension.key),
            'fwde-table__joined': _ctx.joined
          }),
          title: _ctx.cellTitle(row, dimension.key),
          onClick: $event => _ctx.toggleValue(row, dimension.key, $event)
        }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_DimensionValues, {
          row: row,
          keys: _ctx.cellKeys(dimension.key),
          "value-keys": _ctx.valueKeys,
          "full-values": _ctx.state.fullValues,
          opened: _ctx.openValues,
          hosts: _ctx.hosts,
          "cut-ends": _ctx.cutEnds
        }, null, 8, ["row", "keys", "value-keys", "full-values", "opened", "hosts", "cut-ends"])], 10, PivotTablevue_type_template_id_51a9cdce_hoisted_13);
      }), 128)), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.groups, group => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
          key: group.key
        }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(group.metrics, (metric, m) => {
          return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", Object(external_commonjs_vue_commonjs2_vue_root_Vue_["mergeProps"])({
            key: `${group.key}-${metric.id}`,
            class: {
              'fwde-table__number': true,
              'fwde-compare__cell': true,
              'fwde-pivot__cell': true,
              'fwde-compare__group-start': m === 0,
              'fwde-cellbar': _ctx.barStyle(_ctx.cellKey(group.key, metric.id), row) !== null
            },
            style: _ctx.barStyle(_ctx.cellKey(group.key, metric.id), row) || undefined
          }, _ctx.fewMark(row, group.key, metric.id)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.format(metric.id, row[_ctx.cellKey(group.key, metric.id)])), 17);
        }), 128))], 64);
      }), 128)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", PivotTablevue_type_template_id_51a9cdce_hoisted_14, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_RowMenu, {
        label: _ctx.rowLabel(row),
        "can-break-down": _ctx.state.dimensions.length < _ctx.maxDimensions,
        "visits-reason": _ctx.visitsReason(row),
        "filter-reason": _ctx.filterReason(row),
        onFilter: $event => _ctx.$emit('row-filter', row),
        onBreakdown: $event => _ctx.$emit('row-breakdown', row),
        onVisits: $event => _ctx.$emit('row-visits', row)
      }, null, 8, ["label", "can-break-down", "visits-reason", "filter-reason", "onFilter", "onBreakdown", "onVisits"])])]);
    }), 128))])], 2)]),
    _: 1
  }, 8, ["onLayout"]), _ctx.overcountKey ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", PivotTablevue_type_template_id_51a9cdce_hoisted_15, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.overcountKey)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.pivotOvercount ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", PivotTablevue_type_template_id_51a9cdce_hoisted_16, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_PivotOvercountHint')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.totalsNote ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", PivotTablevue_type_template_id_51a9cdce_hoisted_17, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_PivotTotalsNumberConditions')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.marksFewVisits ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_FewVisitsNote, {
    key: 3,
    "visits-to-add": _ctx.visitsToAdd,
    onAdd: _cache[0] || (_cache[0] = $event => _ctx.$emit('add-visits'))
  }, null, 8, ["visits-to-add"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", PivotTablevue_type_template_id_51a9cdce_hoisted_18, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.rowCountKey(_ctx.pivot.rows.length), _ctx.formatNumber(_ctx.pivot.rows.length))) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.$slots.limit ? ',' : '') + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderSlot"])(_ctx.$slots, "limit"), _ctx.offersFullValues ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 0,
    type: "button",
    class: "fwde-table__full",
    onClick: _cache[1] || (_cache[1] = (...args) => _ctx.toggleFullValues && _ctx.toggleFullValues(...args))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.fullValuesLabel), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), _ctx.pivot.rows.length >= _ctx.state.limit ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", PivotTablevue_type_template_id_51a9cdce_hoisted_19, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_LimitReached')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/PivotTable.vue?vue&type=template&id=51a9cdce

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/PivotTable.vue?vue&type=script&lang=ts























/**
 * A pivoted result: the row dimensions on the left; one column group
 * per pivot value, then "Others" (the metrics whose rest is exact) and "Total", each with the
 * metrics; the total row first. Sorting by the row labels or a metric's Total.
 */
/* harmony default export */ var PivotTablevue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    DimensionHeading: DimensionHeading,
    DimensionValues: DimensionValues,
    FewVisitsNote: FewVisitsNote,
    RowMenu: RowMenu,
    TableScroller: TableScroller
  },
  props: {
    rows: {
      type: Array,
      required: true
    },
    state: {
      type: Object,
      required: true
    },
    catalog: {
      type: Object,
      required: true
    },
    /** how many dimensions the setup offers: a row can be broken down below that */
    maxDimensions: {
      type: Number,
      default: LIVE_LIMITS.dimensions
    },
    actionScope: {
      type: Boolean,
      required: true
    },
    currencySymbol: {
      type: String,
      required: true
    },
    /** Matomo's visits log is on for this site */
    visitsLogEnabled: {
      type: Boolean,
      default: false
    },
    /** it takes a row's segment beside the page's (Matomo 6) */
    visitsLogTakesRow: {
      type: Boolean,
      default: false
    },
    /** the metric the note of the grey values offers to add ('' = none) */
    visitsToAdd: {
      type: String,
      default: ''
    }
  },
  emits: ['sort', 'row-filter', 'row-breakdown', 'row-visits', 'full-values', 'add-visits'],
  data() {
    return {
      /** a shortened value or pivot heading is cut on screen (measureCut) */
      valuesCut: false,
      /** the link stays after shortening again (toggleFullValues) */
      holdCut: false,
      /** values opened by a click or tap, by valueCellKey (toggleValue) */
      openValues: {},
      /** the scroller's last width */
      boxWidth: 0,
      /** the dimensions share one column, their own left no room for a number (crowdedAfter) */
      crowded: false,
      /** the headings of the number columns take several lines (wrapsAfter) */
      wraps: false,
      /** the table is wider than its box (the scroller reports it) */
      scrolls: false
    };
  },
  watch: {
    rows() {
      this.crowded = false;
      this.wraps = false;
      this.holdCut = false;
      this.openValues = {};
    },
    // other dimensions are measured anew
    'state.dimensions': function dimensionsChanged() {
      this.crowded = false;
    },
    // full values on or off: values opened one by one follow (shortened again)
    'state.fullValues': function fullValuesChanged() {
      this.wraps = false;
      this.openValues = {};
    }
  },
  mounted() {
    this.measureCut();
  },
  updated() {
    this.measureCut();
  },
  computed: {
    /**
     * the full values switch at the foot: offered while it is on and where a
     * dimension value is shortened
     */
    offersFullValues() {
      const keys = LABEL_COLUMNS.slice(0, this.state.dimensions.length);
      const long = value => headAndTail(String(value))[1] !== '';
      return this.state.fullValues || this.valuesCut && (this.pivot.values.some(value => long(value.label)) || shownRows(this.pivot.rows, this.hosts).some(row => keys.some(key => row[key] !== undefined && long(row[key]))));
    },
    fullValuesLabel() {
      return Object(external_CoreHome_["translate"])(this.state.fullValues ? 'FeinwerkDataExploration_ShortenValues' : 'FeinwerkDataExploration_ShowFullValues');
    },
    pivot() {
      return parsePivotResult(this.rows);
    },
    /** why the rows can add up to more than the total, as the plain table says it; '' when not */
    overcountKey() {
      const unit = overcountUnit(this.state, this.catalog);
      if (!unit) {
        return '';
      }
      return unit === 'visitor' ? 'FeinwerkDataExploration_OvercountHintVisitor' : 'FeinwerkDataExploration_OvercountHintVisit';
    },
    /** a count can add up to more than its Total across the columns */
    pivotOvercount() {
      return pivotOvercounts(this.state, this.catalog);
    },
    /** a rate in grey is in the table: the line below says what grey means */
    marksFewVisits() {
      return hasFewVisits(this.pivot.total ? [this.pivot.total, ...this.pivot.rows] : this.pivot.rows, this.state.metrics, this.groups.map(group => group.key === 'total' ? '' : `__${group.key}`));
    },
    /** the total row counts the rows a number condition hides: say so */
    totalsNote() {
      return !!this.pivot.total && hasNumberCondition(this.state.filters);
    },
    /** the host all values of a URL dimension share, by label column (shown once in the heading) */
    hosts() {
      const hosts = sharedHosts(this.rows, this.state.dimensions);
      return this.joined ? joinedHosts(hosts, this.valueKeys) : hosts;
    },
    /** the rows as their cells show them (paths where the heading names the host) */
    shownRows() {
      return shownRows(this.rows, this.hosts);
    },
    /** the dimension columns that key an opened value (valueCellKey) */
    valueKeys() {
      return LABEL_COLUMNS.slice(0, this.state.dimensions.length);
    },
    /** on a phone the dimensions of a row share one column (joinsDimensions) */
    joined() {
      return this.crowded || joinsDimensions(this.boxWidth, this.state.dimensions.length);
    },
    cutEnds() {
      return cutAtEnd(onPhone(this.boxWidth), this.state.dimensions);
    },
    /** on a phone a heading's host may break, so it never sets the column's width */
    hostWraps() {
      return onPhone(this.boxWidth);
    },
    dimensionNames() {
      return this.state.dimensions.map(id => {
        var _this$catalog$dimensi;
        return ((_this$catalog$dimensi = this.catalog.dimensions.find(d => d.id === id)) === null || _this$catalog$dimensi === void 0 ? void 0 : _this$catalog$dimensi.name) || id;
      });
    },
    /** the dimension columns' headings; the joined one in two lines (second) */
    dimensionColumns() {
      const names = this.joined ? [joinedHeading(this.dimensionNames)] : this.dimensionNames.map(name => [name, '']);
      const lineHosts = headingHosts(this.hosts, this.valueKeys);
      return names.map(([label, second], i) => ({
        key: LABEL_COLUMNS[i],
        label,
        second,
        host: this.joined ? lineHosts[0] : this.hosts[LABEL_COLUMNS[i]] || '',
        secondHost: this.joined ? lineHosts[1] : ''
      }));
    },
    lastDimension() {
      return this.dimensionColumns[this.dimensionColumns.length - 1].key;
    },
    /**
     * the dimension columns only as wide as their values: all but the last whose values are short
     * (a pivot table is wide, so long values always keep their room)
     */
    fitting() {
      return fittingDimensions(this.shownRows, this.dimensionColumns.map(column => column.key), false, this.state.fullValues);
    },
    metrics() {
      return this.state.metrics.map(id => {
        const metric = this.catalog.metrics.find(m => m.id === id);
        const label = metric && this.actionScope && metric.nameInActionScope ? metric.nameInActionScope : (metric === null || metric === void 0 ? void 0 : metric.name) || id;
        return {
          id,
          label
        };
      });
    },
    groups() {
      const groups = this.pivot.values.map((value, n) => ({
        key: `p${n + 1}`,
        title: value.label,
        metrics: this.metrics
      }));
      const total = this.pivot.total || {};
      const others = this.metrics.filter(metric => `${metric.id}__p_others` in total);
      if (this.pivot.others && others.length) {
        groups.push({
          key: 'p_others',
          title: Object(external_CoreHome_["translate"])('General_Others'),
          metrics: others
        });
      }
      const totalGroup = {
        key: 'total',
        title: Object(external_CoreHome_["translate"])('General_Total'),
        metrics: this.metrics
      };
      // the rows are sorted by the Total: on a phone, and wherever the table scrolls sideways, it
      // comes right after the dimensions, so it is in view beside them
      const phone = this.boxWidth > 0 && this.boxWidth < NARROW_WIDTH;
      return phone || this.scrolls ? [totalGroup, ...groups] : [...groups, totalGroup];
    },
    /** what each count's bar is measured against: its column's largest value */
    barMaxima() {
      const maxima = {};
      this.groups.forEach(group => {
        group.metrics.filter(metric => hasShare(metric.id)).forEach(metric => {
          const key = this.cellKey(group.key, metric.id);
          maxima[key] = barMaximum(this.pivot.rows, [key]);
        });
      });
      return maxima;
    },
    sortedRows() {
      const {
        rows
      } = this.pivot;
      if (!shouldSortClientSide(rows.length, this.state.limit, this.state.sort)) {
        return rows;
      }
      return sortByLabel(rows, this.state.sort, this.state.sortOrder, external_CoreHome_["Matomo"].language);
    },
    formatters() {
      return {
        number: v => external_CoreHome_["NumberFormatter"].formatNumber(v, 2, 0),
        percent: v => external_CoreHome_["NumberFormatter"].formatPercent(v, 2, 0),
        currency: v => external_CoreHome_["NumberFormatter"].formatCurrency(v, this.currencySymbol, 2, 2),
        duration: v => formatDuration(v)
      };
    }
  },
  methods: {
    /** a long value that a click shows in full (not while every value shows in full) */
    opensCell(row, key) {
      return !this.state.fullValues && this.cellKeys(key).some(part => opensOnClick(withoutHost(row[part], this.hosts[part])));
    },
    /** the values a dimension cell shows: its own, or on a phone every dimension of the row */
    cellKeys(key) {
      return this.joined ? this.valueKeys : [key];
    },
    titleText: titleText,
    cellTitle(row, key) {
      return titleText(this.cellKeys(key).map(part => String(row[part])).join(LABEL_JOIN));
    },
    /** what a dimension heading sorts by: the joined one by joinedSortKey */
    sortKey(key) {
      return this.joined ? joinedSortKey(this.state.sort, this.valueKeys) : key;
    },
    sortLabel(dimension) {
      return this.joined ? this.dimensionNames[this.valueKeys.indexOf(this.sortKey(dimension.key))] : dimension.label;
    },
    translate: external_CoreHome_["translate"],
    rowCountKey: rowCountKey,
    /** the column of a metric in a group: the plain metric is the row's Total */
    cellKey(group, metric) {
      return group === 'total' ? metric : `${metric}__${group}`;
    },
    /** grey with the reason on hover when few visits are behind a rate */
    fewMark(row, group, metric) {
      return fewVisitsMark(rateFewVisits(row, metric, group === 'total' ? '' : `__${group}`), external_CoreHome_["translate"]);
    },
    /** a cell without a value (a rate without visits) stays empty, not "0 %" */
    format(metricId, value) {
      if (value === null || value === undefined || value === '') {
        return '';
      }
      return formatMetric(metricId, Number(value), this.formatters);
    },
    formatNumber(value) {
      return external_CoreHome_["NumberFormatter"].formatNumber(value, 0, 0);
    },
    onLayout(layout) {
      const {
        length
      } = this.state.dimensions;
      const {
        crowded
      } = this;
      this.crowded = crowdedAfter(crowded, length, layout, this.boxWidth);
      this.wraps = wrapsAfter(this.wraps, this.crowded === crowded, layout, this.boxWidth);
      if (layout.width !== this.boxWidth) {
        this.holdCut = false;
      }
      this.boxWidth = layout.width;
      this.scrolls = layout.overflow;
      this.$nextTick(this.measureCut);
    },
    isLong(value) {
      return headAndTail(String(value))[1] !== '';
    },
    /** a long value's parts with a break chance between them; a short value whole */
    fullValueParts(value) {
      const text = String(value);
      return headAndTail(text)[1] !== '' ? breakParts(text) : [text];
    },
    /**
     * one long value in full on a click or tap, shortened again on the next; not while
     * selecting text. A phone's joined cell opens (or shortens) every long value of its row.
     */
    toggleValue(row, key, event) {
      if (!this.opensCell(row, key) || selectingIn(event.currentTarget)) {
        return;
      }
      this.openValues = toggleOpened(this.openValues, row, this.valueKeys, this.cellKeys(key), shownRows([row], this.hosts)[0]);
      // only the scroller re-renders: look again whether another value is cut
      this.$nextTick(this.measureCut);
    },
    /**
     * whether a shortened value is cut on screen; measured after each
     * render and layout change, kept while the values show in full
     */
    measureCut() {
      if (this.state.fullValues || this.holdCut) {
        return;
      }
      const cut = anyValueCut(this.$el);
      if (cut !== this.valuesCut) {
        this.valuesCut = cut;
      }
    },
    /** back from full values the link stays where it was (focus) until the next measurement */
    toggleFullValues() {
      if (this.state.fullValues) {
        // keeps the focused link until the rows or the width change
        this.valuesCut = true;
        this.holdCut = true;
      }
      this.$emit('full-values', !this.state.fullValues);
    },
    barStyle(key, row) {
      if (!(key in this.barMaxima)) {
        return null;
      }
      const width = cellBarWidth(row[key], this.barMaxima[key]);
      return width === null ? null : {
        '--fwde-bar': `${width}%`
      };
    },
    rowLabel(row) {
      return LABEL_COLUMNS.filter(column => row[column] !== undefined).map(column => String(row[column])).join(LABEL_JOIN);
    },
    filterReason(row) {
      return canFilterTo(row) ? '' : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_NoFilterForRow');
    },
    visitsReason(row) {
      const reason = visitsReason(row, this.visitsLogEnabled, this.visitsLogTakesRow);
      return reason ? Object(external_CoreHome_["translate"])(`FeinwerkDataExploration_${reason}`) : '';
    },
    ariaSort(key) {
      if (this.state.sort !== key) {
        return 'none';
      }
      return this.state.sortOrder === 'asc' ? 'ascending' : 'descending';
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/PivotTable.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/PivotTable.vue



PivotTablevue_type_script_lang_ts.render = PivotTablevue_type_template_id_51a9cdce_render

/* harmony default export */ var PivotTable = (PivotTablevue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/PivotPicker.vue?vue&type=template&id=4e337d77

const PivotPickervue_type_template_id_4e337d77_hoisted_1 = {
  class: "fwde-picker fwde-pivot-picker"
};
const PivotPickervue_type_template_id_4e337d77_hoisted_2 = {
  class: "fwde-picker__slot"
};
const PivotPickervue_type_template_id_4e337d77_hoisted_3 = {
  class: "fwde-field__label"
};
const PivotPickervue_type_template_id_4e337d77_hoisted_4 = ["disabled", "aria-expanded"];
const PivotPickervue_type_template_id_4e337d77_hoisted_5 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-chevron-down",
  "aria-hidden": "true"
}, null, -1);
const PivotPickervue_type_template_id_4e337d77_hoisted_6 = {
  key: 0,
  class: "fwde-pivot-picker__paused"
};
const PivotPickervue_type_template_id_4e337d77_hoisted_7 = {
  key: 1,
  class: "fwde-picker__panel"
};
const PivotPickervue_type_template_id_4e337d77_hoisted_8 = {
  key: 0,
  class: "fwde-pivot-picker__limit"
};
function PivotPickervue_type_template_id_4e337d77_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_SearchableList = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SearchableList");
  const _component_SegmentedSwitch = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SegmentedSwitch");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", PivotPickervue_type_template_id_4e337d77_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", PivotPickervue_type_template_id_4e337d77_hoisted_2, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", PivotPickervue_type_template_id_4e337d77_hoisted_3, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_Pivot')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    ref: "current",
    type: "button",
    class: "fwde-picker__current",
    disabled: _ctx.comparing,
    "aria-expanded": _ctx.open ? 'true' : 'false',
    onClick: _cache[0] || (_cache[0] = $event => _ctx.open = !_ctx.open)
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.currentName), 1), PivotPickervue_type_template_id_4e337d77_hoisted_5], 8, PivotPickervue_type_template_id_4e337d77_hoisted_4), _ctx.comparing ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", PivotPickervue_type_template_id_4e337d77_hoisted_6, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_PivotPaused')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.open && !_ctx.comparing ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", PivotPickervue_type_template_id_4e337d77_hoisted_7, [_ctx.state.pivot ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 0,
    type: "button",
    class: "btn btn-outline fwde-picker__none",
    onClick: _cache[1] || (_cache[1] = $event => _ctx.choose(null))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_NoSecondDimension')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_SearchableList, {
    items: _ctx.items,
    selected: _ctx.state.pivot ? [_ctx.state.pivot] : [],
    "search-label": _ctx.translate('FeinwerkDataExploration_SearchDimensions'),
    onToggle: _cache[2] || (_cache[2] = $event => _ctx.choose($event)),
    onClose: _ctx.close
  }, null, 8, ["items", "selected", "search-label", "onClose"])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), _ctx.state.pivot && _ctx.state.pivot !== _ctx.PIVOT_WEEKDAY && !_ctx.comparing ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", PivotPickervue_type_template_id_4e337d77_hoisted_8, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_SegmentedSwitch, {
    options: _ctx.limitOptions,
    "model-value": String(_ctx.state.pivotLimit),
    label: _ctx.translate('FeinwerkDataExploration_PivotValues'),
    "onUpdate:modelValue": _cache[3] || (_cache[3] = $event => _ctx.$emit('change', {
      pivot: _ctx.state.pivot,
      pivotLimit: Number($event)
    }))
  }, null, 8, ["options", "model-value", "label"])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/PivotPicker.vue?vue&type=template&id=4e337d77

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/PivotPicker.vue?vue&type=script&lang=ts






/**
 * "Columns (pivot)": a dimension whose top values become column
 * groups, and how many (3, 5, 10). Off while Matomo compares: the comparison wins, the pivot stays
 * in the link and comes back when the comparison ends.
 */
/* harmony default export */ var PivotPickervue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    SearchableList: SearchableList,
    SegmentedSwitch: SegmentedSwitch
  },
  props: {
    catalog: {
      type: Object,
      required: true
    },
    state: {
      type: Object,
      required: true
    },
    /** Matomo compares segments or periods */
    comparing: {
      type: Boolean,
      default: false
    }
  },
  emits: ['change'],
  data() {
    return {
      open: false,
      PIVOT_WEEKDAY: PIVOT_WEEKDAY
    };
  },
  computed: {
    currentName() {
      const dimension = this.catalog.dimensions.find(d => d.id === this.state.pivot);
      return dimension ? dimension.name : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_NoSecondDimension');
    },
    items() {
      const reasons = pivotReasons(this.state, this.catalog);
      return this.catalog.dimensions.map(d => ({
        key: d.id,
        label: d.name,
        group: GROUP_KEYS[d.group] ? Object(external_CoreHome_["translate"])(GROUP_KEYS[d.group]) : d.group,
        reason: reasons[d.id]
      }));
    },
    limitOptions() {
      const reasons = pivotLimitReasons(this.state);
      return PIVOT_LIMITS.map(limit => ({
        value: String(limit),
        label: String(limit),
        disabled: reasons[limit] !== null,
        title: reasons[limit] ? Object(external_CoreHome_["translate"])(reasons[limit]) : undefined
      }));
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    choose(id) {
      this.open = false;
      this.$emit('change', {
        pivot: id,
        pivotLimit: id === this.state.pivot ? this.state.pivotLimit : PIVOT_DEFAULT_LIMIT
      });
    },
    /** Escape in the list: close it and give the focus back to its button */
    close() {
      this.open = false;
      this.$nextTick(() => {
        const button = this.$refs.current;
        if (button) {
          button.focus();
        }
      });
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/PivotPicker.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/PivotPicker.vue



PivotPickervue_type_script_lang_ts.render = PivotPickervue_type_template_id_4e337d77_render

/* harmony default export */ var PivotPicker = (PivotPickervue_type_script_lang_ts);
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/funnelState.ts
/** As FunnelStep::OPERATORS in PHP: the conditions of the text steps. */
const OPERATORS_BY_TYPE = {
  pageUrl: ['contains', 'equals', 'startsWith'],
  pageTitle: ['contains', 'equals', 'startsWith'],
  eventCategory: ['contains', 'equals'],
  eventAction: ['contains', 'equals'],
  eventName: ['contains', 'equals'],
  siteSearch: ['contains', 'equals'],
  download: ['contains', 'equals'],
  outlink: ['contains', 'equals']
};
const STEP_TYPES = ['pageUrl', 'pageTitle', 'eventCategory', 'eventAction', 'eventName', 'siteSearch', 'download', 'outlink', 'goal', 'anyGoal'];
const MAX_STEP_TEXT = 1000;
function isGoalType(type) {
  return type === 'goal' || type === 'anyGoal';
}
function emptyStep() {
  return {
    type: 'pageUrl',
    operator: 'contains',
    value: '',
    idGoal: null
  };
}
function goalStep(type, idGoal) {
  return {
    type,
    operator: '',
    value: '',
    idGoal
  };
}
/**
 * The steps of the hash parameter fwdeSteps: "type~operator~value;…" with the value URI-encoded
 * (only the first two "~" separate), goals "goal~~3" and "anyGoal~~". Invalid entries are left
 * out; a goal the website does not have becomes a goal step still to choose; more than maxSteps
 * are cut and fewer than two padded with empty steps. Texts stay as typed (not trimmed).
 */
function parseSteps(value, goalIds, maxSteps) {
  const steps = [];
  String(value || '').split(';').forEach(entry => {
    const first = entry.indexOf('~');
    const second = first < 0 ? -1 : entry.indexOf('~', first + 1);
    if (second < 0 || steps.length >= maxSteps) {
      return;
    }
    const type = entry.substring(0, first);
    const operator = entry.substring(first + 1, second);
    let text;
    try {
      text = decodeURIComponent(entry.substring(second + 1));
    } catch (e) {
      return;
    }
    if (type === 'anyGoal') {
      steps.push(goalStep('anyGoal', null));
    } else if (type === 'goal') {
      const id = Number(text);
      steps.push(goalStep('goal', Number.isInteger(id) && goalIds.includes(id) ? id : null));
    } else if ((OPERATORS_BY_TYPE[type] || []).includes(operator)) {
      steps.push({
        type: type,
        operator: operator,
        value: text,
        idGoal: null
      });
    }
  });
  while (steps.length < 2) {
    steps.push(emptyStep());
  }
  return steps;
}
function toStepsParam(steps) {
  return steps.map(step => {
    if (step.type === 'goal') {
      return `goal~~${step.idGoal === null ? '' : step.idGoal}`;
    }
    if (step.type === 'anyGoal') {
      return 'anyGoal~~';
    }
    return `${step.type}~${step.operator}~${encodeURIComponent(step.value)}`;
  }).join(';');
}
function isComplete(step) {
  if (step.type === 'goal') {
    return step.idGoal !== null;
  }
  if (step.type === 'anyGoal') {
    return true;
  }
  const text = step.value.trim();
  return text !== '' && text.length <= MAX_STEP_TEXT;
}
function canRun(steps) {
  return steps.length >= 2 && steps.every(isComplete);
}
/** The definition for FeinwerkDataExploration.getFunnel. */
function toFunnelDefinition(steps) {
  return {
    steps: steps.map(step => {
      if (step.type === 'goal') {
        return {
          type: 'goal',
          idGoal: step.idGoal
        };
      }
      if (step.type === 'anyGoal') {
        return {
          type: 'anyGoal'
        };
      }
      return {
        type: step.type,
        operator: step.operator,
        value: step.value.trim()
      };
    })
  };
}
/**
 * The step after its type was changed: text kept between text types, the operator kept where the
 * new type allows it, goal steps without operator and text.
 */
function withType(step, type) {
  if (type === 'goal' || type === 'anyGoal') {
    return goalStep(type, null);
  }
  const operators = OPERATORS_BY_TYPE[type];
  return {
    type,
    operator: operators.includes(step.operator) ? step.operator : 'contains',
    value: isGoalType(step.type) ? '' : step.value,
    idGoal: null
  };
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/exportLink.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */



/**
 * A download link for the current exploration, built like Matomo's own report export links.
 *
 * @param source the source of the table shown ('live': Matomo's own tables alone)
 */
function exportUrl(state, format, columns = [], source = '') {
  const parsed = external_CoreHome_["MatomoUrl"].parsed.value;
  const params = {
    module: 'API',
    method: 'FeinwerkDataExploration.getExploration',
    format,
    idSite: parsed.idSite,
    period: parsed.period,
    date: parsed.date,
    segment: parsed.segment || '',
    // with comparison columns the pivot is paused (the comparison wins)
    definition: JSON.stringify(toDefinition(state, columns.length > 1)),
    readableColumns: 1,
    filter_limit: -1,
    language: external_CoreHome_["Matomo"].language,
    token_auth: external_CoreHome_["Matomo"].token_auth,
    force_api_session: 1
  };
  if (source) {
    params.dataSource = source;
  }
  if (columns.length > 1) {
    // all comparison columns in one request
    params.comparisons = JSON.stringify(columns.slice(1).map(c => ({
      segment: c.segment,
      period: c.period,
      date: c.date
    })));
  }
  return `${window.location.href.split(/[?#]/)[0]}?${external_CoreHome_["MatomoUrl"].stringify(params)}`;
}
/**
 * A download link for the current funnel, with the columns named in the user's language.
 */
function funnelExportUrl(steps, format) {
  const parsed = external_CoreHome_["MatomoUrl"].parsed.value;
  const params = {
    module: 'API',
    method: 'FeinwerkDataExploration.getFunnel',
    format,
    idSite: parsed.idSite,
    period: parsed.period,
    date: parsed.date,
    segment: parsed.segment || '',
    definition: JSON.stringify(toFunnelDefinition(steps)),
    readableColumns: 1,
    filter_limit: -1,
    language: external_CoreHome_["Matomo"].language,
    token_auth: external_CoreHome_["Matomo"].token_auth,
    force_api_session: 1
  };
  return `${window.location.href.split(/[?#]/)[0]}?${external_CoreHome_["MatomoUrl"].stringify(params)}`;
}
/**
 * The export of an archived result: Matomo's export of the saved exploration's report for the
 * page's period, flat, one column per dimension. The report applies its own segment (the page's is
 * the same one).
 */
function archivedExportUrl(idSaved, format) {
  const parsed = external_CoreHome_["MatomoUrl"].parsed.value;
  const params = {
    module: 'API',
    method: 'FeinwerkDataExploration.getSavedReport',
    format,
    idSite: parsed.idSite,
    period: parsed.period,
    date: parsed.date,
    idSaved,
    flat: 1,
    show_dimensions: 1,
    translateColumnNames: 1,
    filter_limit: -1,
    language: external_CoreHome_["Matomo"].language,
    token_auth: external_CoreHome_["Matomo"].token_auth,
    force_api_session: 1
  };
  return `${window.location.href.split(/[?#]/)[0]}?${external_CoreHome_["MatomoUrl"].stringify(params)}`;
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/ExplorationToolbar.vue?vue&type=template&id=cb933d62

const ExplorationToolbarvue_type_template_id_cb933d62_hoisted_1 = {
  class: "fwde-toolbar"
};
const ExplorationToolbarvue_type_template_id_cb933d62_hoisted_2 = {
  key: 1,
  ref: "exportMenu",
  class: "fwde-menu"
};
const ExplorationToolbarvue_type_template_id_cb933d62_hoisted_3 = ["aria-expanded"];
const ExplorationToolbarvue_type_template_id_cb933d62_hoisted_4 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-export",
  "aria-hidden": "true"
}, null, -1);
const ExplorationToolbarvue_type_template_id_cb933d62_hoisted_5 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-chevron-down",
  "aria-hidden": "true"
}, null, -1);
const ExplorationToolbarvue_type_template_id_cb933d62_hoisted_6 = {
  key: 0,
  class: "fwde-menu__list"
};
const ExplorationToolbarvue_type_template_id_cb933d62_hoisted_7 = ["href"];
const ExplorationToolbarvue_type_template_id_cb933d62_hoisted_8 = {
  class: "fwde-toolbar__end"
};
const ExplorationToolbarvue_type_template_id_cb933d62_hoisted_9 = {
  ref: "copyBox",
  class: "fwde-copybox"
};
const ExplorationToolbarvue_type_template_id_cb933d62_hoisted_10 = ["aria-expanded", "aria-label"];
const ExplorationToolbarvue_type_template_id_cb933d62_hoisted_11 = {
  key: 0,
  class: "fwde-menu__list"
};
const ExplorationToolbarvue_type_template_id_cb933d62_hoisted_12 = ["href"];
const ExplorationToolbarvue_type_template_id_cb933d62_hoisted_13 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-export",
  "aria-hidden": "true"
}, null, -1);
const ExplorationToolbarvue_type_template_id_cb933d62_hoisted_14 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-content-copy",
  "aria-hidden": "true"
}, null, -1);
const ExplorationToolbarvue_type_template_id_cb933d62_hoisted_15 = {
  key: 1,
  class: "fwde-menu__list fwde-copylink"
};
const ExplorationToolbarvue_type_template_id_cb933d62_hoisted_16 = {
  class: "fwde-copylink__label"
};
const ExplorationToolbarvue_type_template_id_cb933d62_hoisted_17 = ["value"];
function ExplorationToolbarvue_type_template_id_cb933d62_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_SegmentedSwitch = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SegmentedSwitch");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", ExplorationToolbarvue_type_template_id_cb933d62_hoisted_1, [_ctx.state ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_SegmentedSwitch, {
    key: 0,
    class: "fwde-toolbar__view",
    options: _ctx.viewSwitch,
    "model-value": _ctx.view,
    label: _ctx.translate('FeinwerkDataExploration_View'),
    "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => _ctx.$emit('view', $event))
  }, null, 8, ["options", "model-value", "label"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.canExport && !_ctx.phone ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", ExplorationToolbarvue_type_template_id_cb933d62_hoisted_2, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwde-button",
    "aria-haspopup": "true",
    "aria-expanded": _ctx.exportOpen ? 'true' : 'false',
    onClick: _cache[1] || (_cache[1] = $event => _ctx.exportOpen = !_ctx.exportOpen)
  }, [ExplorationToolbarvue_type_template_id_cb933d62_hoisted_4, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('General_Export')) + " ", 1), ExplorationToolbarvue_type_template_id_cb933d62_hoisted_5], 8, ExplorationToolbarvue_type_template_id_cb933d62_hoisted_3), _ctx.exportOpen ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("ul", ExplorationToolbarvue_type_template_id_cb933d62_hoisted_6, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.formats, format => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
      key: format
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
      class: "fwde-menu__item",
      href: _ctx.exportHref(format),
      target: "_blank",
      rel: "noreferrer noopener",
      onClick: _cache[2] || (_cache[2] = $event => _ctx.exportOpen = false)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ExportAs', format)), 9, ExplorationToolbarvue_type_template_id_cb933d62_hoisted_7)]);
  }), 128))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 512)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", ExplorationToolbarvue_type_template_id_cb933d62_hoisted_8, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderSlot"])(_ctx.$slots, "default"), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", ExplorationToolbarvue_type_template_id_cb933d62_hoisted_9, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwde-icon-button fwde-toolbar__more",
    "aria-haspopup": "true",
    "aria-expanded": _ctx.moreOpen ? 'true' : 'false',
    "aria-label": _ctx.moreText,
    onClick: _cache[3] || (_cache[3] = (...args) => _ctx.toggleMore && _ctx.toggleMore(...args))
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(_ctx.copied ? 'icon-ok' : 'icon-more-verti'),
    "aria-hidden": "true"
  }, null, 2)], 8, ExplorationToolbarvue_type_template_id_cb933d62_hoisted_10), _ctx.moreOpen ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("ul", ExplorationToolbarvue_type_template_id_cb933d62_hoisted_11, [_ctx.phone && _ctx.canExport ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.formats, format => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
      key: format
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
      class: "fwde-menu__item",
      href: _ctx.exportHref(format),
      target: "_blank",
      rel: "noreferrer noopener",
      onClick: _cache[4] || (_cache[4] = $event => _ctx.moreOpen = false)
    }, [ExplorationToolbarvue_type_template_id_cb933d62_hoisted_13, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ExportAs', format)), 1)], 8, ExplorationToolbarvue_type_template_id_cb933d62_hoisted_12)]);
  }), 128)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("li", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwde-menu__item fwde-toolbar__copy",
    onClick: _cache[5] || (_cache[5] = (...args) => _ctx.copyLink && _ctx.copyLink(...args))
  }, [ExplorationToolbarvue_type_template_id_cb933d62_hoisted_14, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_CopyLink')), 1)])])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.manualLink ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", ExplorationToolbarvue_type_template_id_cb933d62_hoisted_15, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("label", ExplorationToolbarvue_type_template_id_cb933d62_hoisted_16, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_CopyLinkByHand')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("input", {
    ref: "manualInput",
    class: "browser-default fwde-input",
    type: "text",
    readonly: "",
    value: _ctx.manualLink,
    onFocus: _cache[6] || (_cache[6] = (...args) => _ctx.selectAll && _ctx.selectAll(...args)),
    onKeydown: _cache[7] || (_cache[7] = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withKeys"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withModifiers"])((...args) => _ctx.closeManual && _ctx.closeManual(...args), ["stop"]), ["escape"]))
  }, null, 40, ExplorationToolbarvue_type_template_id_cb933d62_hoisted_17)])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 512)])]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ExplorationToolbar.vue?vue&type=template&id=cb933d62

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/ExplorationToolbar.vue?vue&type=script&lang=ts






/* harmony default export */ var ExplorationToolbarvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    SegmentedSwitch: SegmentedSwitch
  },
  props: {
    /** the free-form table; null for pages without view switch (funnel) */
    state: {
      type: Object,
      default: null
    },
    view: {
      type: String,
      default: 'table'
    },
    canChart: {
      type: Boolean,
      default: false
    },
    /** the export link of a page without state (funnel) */
    exportUrlFor: {
      type: Function,
      default: undefined
    }
  },
  emits: ['view'],
  data() {
    return {
      copied: false,
      /** the link shown for copying by hand when the browser refuses ('' = hidden) */
      manualLink: '',
      timer: 0,
      exportOpen: false,
      moreOpen: false,
      formats: ['CSV', 'TSV'],
      /** a phone: Export is in the ⋮ menu */
      phone: matchesMedia(PHONE_PAGE_QUERY),
      stopWatching: () => undefined
    };
  },
  mounted() {
    this.stopWatching = watchMedia(PHONE_PAGE_QUERY, matches => {
      this.phone = matches;
    });
    document.addEventListener('click', this.onDocumentClick);
    document.addEventListener('keydown', this.onKeydown);
  },
  beforeUnmount() {
    this.stopWatching();
    window.clearTimeout(this.timer);
    document.removeEventListener('click', this.onDocumentClick);
    document.removeEventListener('keydown', this.onKeydown);
  },
  computed: {
    canExport() {
      return !!(this.state || this.exportUrlFor);
    },
    viewOptions() {
      return [{
        view: 'table',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ViewTable')
      }, {
        view: 'chart',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ViewChart')
      }, {
        view: 'both',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ViewBoth')
      }];
    },
    /** Chart and Both need rows: disabled with the reason as tooltip */
    viewSwitch() {
      return this.viewOptions.map(option => {
        const needsRows = option.view !== 'table' && !this.canChart;
        return {
          value: option.view,
          label: option.label,
          disabled: needsRows,
          title: needsRows ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ChartNeedsRows') : undefined
        };
      });
    },
    /** the ⋮ button's name; after a copy it says so for a moment */
    moreText() {
      return this.copied ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_LinkCopied') : Object(external_CoreHome_["translate"])('General_More');
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    exportHref(format) {
      if (this.exportUrlFor) {
        return this.exportUrlFor(format);
      }
      return this.state ? exportUrl(this.state, format) : '';
    },
    toggleMore() {
      this.moreOpen = !this.moreOpen;
      this.manualLink = '';
    },
    onDocumentClick(event) {
      // by the click's path as it began: a clicked menu item is gone from the page by the time
      // the click reaches the document (the menu closed on it), yet the click was inside
      const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
      const inside = el => !!el && (path.includes(el) || el.contains(event.target));
      const copyBox = this.$refs.copyBox;
      if ((this.manualLink || this.moreOpen) && !inside(copyBox)) {
        this.manualLink = '';
        this.moreOpen = false;
      }
      if (this.exportOpen && !inside(this.$refs.exportMenu)) {
        this.exportOpen = false;
      }
    },
    onKeydown(event) {
      if (event.key === 'Escape') {
        const wasOpen = this.moreOpen;
        this.exportOpen = false;
        this.moreOpen = false;
        this.manualLink = '';
        if (wasOpen) {
          this.focusMore();
        }
      }
    },
    /**
     * The clipboard first; without it (Matomo over http) or when the browser refuses, the older
     * copy command; when that fails too, the link selected in a field to copy by hand
     * (never a silent failure, the user would paste an old clipboard).
     */
    copyLink() {
      const url = window.location.href;
      this.manualLink = '';
      this.moreOpen = false;
      this.focusMore();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(() => this.copiedNow()).catch(() => this.copyWithCommand(url));
        return;
      }
      this.copyWithCommand(url);
    },
    copyWithCommand(url) {
      let copied = false;
      if (typeof document.execCommand === 'function') {
        const field = document.createElement('textarea');
        field.value = url;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.top = '-1000px';
        document.body.appendChild(field);
        field.select();
        try {
          copied = document.execCommand('copy');
        } catch (e) {
          copied = false;
        }
        document.body.removeChild(field);
      }
      if (copied) {
        this.copiedNow();
        return;
      }
      this.manualLink = url;
      this.$nextTick(() => {
        const input = this.$refs.manualInput;
        if (input) {
          input.focus();
          input.select();
        }
      });
    },
    copiedNow() {
      this.copied = true;
      window.clearTimeout(this.timer);
      this.timer = window.setTimeout(() => {
        this.copied = false;
      }, 2500);
    },
    selectAll(event) {
      event.target.select();
    },
    closeManual() {
      this.manualLink = '';
      this.focusMore();
    },
    focusMore() {
      const button = this.$el.querySelector('.fwde-toolbar__more');
      if (button) {
        button.focus();
      }
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ExplorationToolbar.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ExplorationToolbar.vue



ExplorationToolbarvue_type_script_lang_ts.render = ExplorationToolbarvue_type_template_id_cb933d62_render

/* harmony default export */ var ExplorationToolbar = (ExplorationToolbarvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/SavedPicker.vue?vue&type=template&id=3689dbd7

const SavedPickervue_type_template_id_3689dbd7_hoisted_1 = {
  class: "fwde-saved"
};
const SavedPickervue_type_template_id_3689dbd7_hoisted_2 = {
  class: "fwde-field__label",
  for: "fwde-saved-select"
};
const SavedPickervue_type_template_id_3689dbd7_hoisted_3 = {
  class: "fwde-saved__row"
};
const SavedPickervue_type_template_id_3689dbd7_hoisted_4 = ["value"];
const SavedPickervue_type_template_id_3689dbd7_hoisted_5 = {
  value: ""
};
const SavedPickervue_type_template_id_3689dbd7_hoisted_6 = ["label"];
const SavedPickervue_type_template_id_3689dbd7_hoisted_7 = ["value"];
const SavedPickervue_type_template_id_3689dbd7_hoisted_8 = ["label"];
const SavedPickervue_type_template_id_3689dbd7_hoisted_9 = ["value"];
const SavedPickervue_type_template_id_3689dbd7_hoisted_10 = {
  key: 0,
  class: "fwde-saved__copy"
};
const SavedPickervue_type_template_id_3689dbd7_hoisted_11 = ["aria-expanded"];
function SavedPickervue_type_template_id_3689dbd7_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_ManageSavedDialog = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("ManageSavedDialog");
  const _component_SidePanel = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SidePanel");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", SavedPickervue_type_template_id_3689dbd7_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("label", SavedPickervue_type_template_id_3689dbd7_hoisted_2, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SavedExplorations')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", SavedPickervue_type_template_id_3689dbd7_hoisted_3, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("select", {
    id: "fwde-saved-select",
    class: "browser-default fwde-select fwde-saved__select",
    value: _ctx.current ? String(_ctx.current.id) : '',
    onChange: _cache[0] || (_cache[0] = (...args) => _ctx.onChange && _ctx.onChange(...args))
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("option", SavedPickervue_type_template_id_3689dbd7_hoisted_5, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_NewExploration')), 1), _ctx.groups.mine.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("optgroup", {
    key: 0,
    label: _ctx.translate('FeinwerkDataExploration_MyExplorations')
  }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.groups.mine, saved => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("option", {
      key: saved.id,
      value: String(saved.id)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(saved.shared ? _ctx.translate('FeinwerkDataExploration_SavedShared', _ctx.displayName(saved)) : _ctx.displayName(saved)), 9, SavedPickervue_type_template_id_3689dbd7_hoisted_7);
  }), 128))], 8, SavedPickervue_type_template_id_3689dbd7_hoisted_6)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.groups.shared.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("optgroup", {
    key: 1,
    label: _ctx.translate('FeinwerkDataExploration_SharedByOthers')
  }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.groups.shared, saved => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("option", {
      key: saved.id,
      value: String(saved.id)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.ownedBy(saved)), 9, SavedPickervue_type_template_id_3689dbd7_hoisted_9);
  }), 128))], 8, SavedPickervue_type_template_id_3689dbd7_hoisted_8)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 40, SavedPickervue_type_template_id_3689dbd7_hoisted_4), _ctx.canCopy && _ctx.copy && _ctx.copyStore && _ctx.current ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", SavedPickervue_type_template_id_3689dbd7_hoisted_10, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveDynamicComponent"])(_ctx.copy.action), {
    "action-form-data": {
      idSaved: _ctx.current.id
    },
    "modal-store": _ctx.copyStore,
    "is-action-visible": true,
    "is-action-enabled": true
  }, null, 8, ["action-form-data", "modal-store"])), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveDynamicComponent"])(_ctx.copy.modal), {
    "modal-store": _ctx.copyStore
  }, null, 8, ["modal-store"]))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), _ctx.showManage ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 0,
    type: "button",
    class: "fwde-saved__manage",
    "aria-haspopup": "dialog",
    "aria-expanded": _ctx.managing ? 'true' : 'false',
    onClick: _cache[1] || (_cache[1] = $event => _ctx.managing = true)
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ManageExplorations')), 9, SavedPickervue_type_template_id_3689dbd7_hoisted_11)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.showManage || _ctx.managing ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_SidePanel, {
    key: 1,
    open: _ctx.managing,
    title: _ctx.translate('FeinwerkDataExploration_ManageExplorations'),
    "close-label": _ctx.translate('General_Close'),
    "scope-class": "fwde-page fwde-managepanel",
    "initial-focus": "panel",
    "onUpdate:open": _cache[4] || (_cache[4] = $event => _ctx.managing = $event)
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_ManageSavedDialog, {
      saved: _ctx.saved,
      remove: _ctx.removeSaved,
      place: _ctx.placeSaved,
      "menu-sections": _ctx.menuSections,
      login: _ctx.login,
      onDeleted: _cache[2] || (_cache[2] = $event => _ctx.$emit('deleted', $event)),
      onPlaced: _cache[3] || (_cache[3] = $event => _ctx.$emit('changed', $event)),
      onOpen: _ctx.openFromManage
    }, null, 8, ["saved", "remove", "place", "menu-sections", "login", "onOpen"])]),
    _: 1
  }, 8, ["open", "title", "close-label"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SavedPicker.vue?vue&type=template&id=3689dbd7

// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/fastData.ts

/** one browser page: Matomo creates the page's component anew for every period or segment */
const browserPage = Math.random().toString(36).slice(2, 12).padEnd(10, '0');
/** The place of one kind of question (table, trend, total ...) on this browser page. */
function placeOf(kind) {
  return `${browserPage}-${kind}`;
}
/** What a request says about its source: nothing on a Matomo that has no fast data (null). */
function questionParams(question) {
  if (!question) {
    return {};
  }
  return Object.assign({
    place: question.place
  }, question.source ? {
    dataSource: question.source
  } : {});
}
/** Until when the fast data went that answered these rows (UTC); '' for any other source. */
function asOfRows(rows) {
  return rows && rows.length ? String(rows[0].fwde_as_of || '') : '';
}
/** The points of a trend's rows: the first one names them when they are weeks or months. */
function trendUnitOf(rows) {
  const unit = rows.length ? rows[0].fwde_unit : '';
  return unit === 'week' || unit === 'month' ? unit : 'day';
}
/** What follows a table asks the table's source, so that a view never mixes two. */
function followingSource(tableAsOf) {
  return tableAsOf ? '' : 'live';
}
/** The website's day now (YYYY-MM-DD). */
function websiteDay(offsetSeconds, now = Date.now()) {
  return new Date(now + offsetSeconds * 1000).toISOString().slice(0, 10);
}
function clockText(asOf, {
  offsetSeconds,
  language,
  hourLabels
}, options) {
  const hour12 = /[ap]\.?\s?m/i.test(hourLabels[0] || '');
  const time = new Date(Date.parse(asOf) + offsetSeconds * 1000);
  const clock = Object.assign(Object.assign({}, options), {}, {
    hour: hour12 ? 'numeric' : '2-digit',
    minute: '2-digit',
    hourCycle: hour12 ? 'h12' : 'h23',
    timeZone: 'UTC'
  });
  try {
    return new Intl.DateTimeFormat(language || 'en', clock).format(time);
  } catch (e) {
    return new Intl.DateTimeFormat('en', clock).format(time);
  }
}
/**
 * The chip of a result from the website's fast data, null for any other: until when, in the
 * website's time, where the period goes on after that; its title says it always.
 *
 * @param today the website's day
 */
function fastChip(asOf, shown, clock, translate) {
  if (!asOf || !Number.isFinite(Date.parse(asOf))) {
    return null;
  }
  const day = websiteDay(clock.offsetSeconds, Date.parse(asOf));
  const last = periodLastDay(shown.period, shown.date, shown.today);
  const goesOn = last === null || last >= day;
  const isToday = day === shown.today;
  return {
    text: goesOn ? translate('FeinwerkDataExploration_FastDataChipAsOf', clockText(asOf, clock, isToday ? {} : {
      month: 'short',
      day: 'numeric'
    })) : translate('FeinwerkDataExploration_FastDataChip'),
    title: translate('FeinwerkDataExploration_FastDataChipTitle', clockText(asOf, clock, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }))
  };
}
/**
 * Whether the link that opened the page asks for the archived result of this saved exploration
 * (fwdeArchived: its id and the period), while the page still shows that period.
 */
function opensArchive(params, idSaved) {
  return idSaved > 0 && String(params.fwdeArchived || '') === `${idSaved},${String(params.period || '')},${String(params.date || '')}`;
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/api.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */





const OPTIONS = {
  createErrorNotification: false
};
/** What to show for an error, never nothing. The API HTML-escapes exception messages. */
function errorText(error) {
  const message = typeof error === 'string' ? error : error === null || error === void 0 ? void 0 : error.message;
  return external_CoreHome_["Matomo"].helper.htmlDecode(wordsOf(message || ''));
}
/** the answered catalogs per website and language, for the life of the browser page */
const catalogs = {};
/**
 * The dimensions and metrics of the website. Matomo creates the page anew for every period,
 * segment or comparison change, while the catalog depends only on website and language: asked
 * once per browser page. Only an answer is kept, never the request itself: Matomo aborts the
 * running requests when the page changes, and an aborted request never settles.
 */
function loadCatalog() {
  const key = `${String(external_CoreHome_["MatomoUrl"].parsed.value.idSite || '')}|${external_CoreHome_["Matomo"].language}`;
  if (catalogs[key]) {
    return Promise.resolve(catalogs[key]);
  }
  return Promise.all([external_CoreHome_["AjaxHelper"].fetch({
    method: 'FeinwerkDataExploration.getAvailableDimensions',
    filter_limit: -1
  }, OPTIONS), external_CoreHome_["AjaxHelper"].fetch({
    method: 'FeinwerkDataExploration.getAvailableMetrics',
    filter_limit: -1
  }, OPTIONS)]).then(([dimensions, metrics]) => {
    catalogs[key] = {
      dimensions,
      metrics
    };
    return catalogs[key];
  });
}
/** Whether the website has fast data and what an exploration may hold now. */
function loadFastData() {
  return external_CoreHome_["AjaxHelper"].fetch({
    method: 'FeinwerkDataExploration.getFastData'
  }, OPTIONS);
}
/** The visits of the period in the URL, with the limits that apply (for the warnings). */
function loadPeriodVisits() {
  return external_CoreHome_["AjaxHelper"].fetch({
    method: 'FeinwerkDataExploration.getPeriodVisits'
  }, OPTIONS);
}
/** The most recent days of the period in the URL that an exploration may read; empty when none. */
function loadSuggestedPeriod() {
  return external_CoreHome_["AjaxHelper"].fetch({
    method: 'FeinwerkDataExploration.getSuggestedPeriod'
  }, OPTIONS);
}
/**
 * The raw data check of one period: missing and incomplete days, the website's first day with
 * data; with a saved exploration also whether its report has more of the days (reportHasMore).
 */
function loadRawCoverage(period, date, abortController, idSaved = 0) {
  return external_CoreHome_["AjaxHelper"].post({
    method: 'FeinwerkDataExploration.getRawDataCoverage',
    format: 'json'
  }, Object.assign({
    period,
    date
  }, idSaved ? {
    idSaved: String(idSaved)
  } : {}), Object.assign(Object.assign({}, OPTIONS), {}, {
    abortController
  }));
}
function loadSaved() {
  return external_CoreHome_["AjaxHelper"].fetch({
    method: 'FeinwerkDataExploration.getSavedExplorations',
    filter_limit: -1
  }, OPTIONS).then(list => Array.isArray(list) ? list : []);
}
/**
 * The save panel's choice to archive an exploration for the website's pre-processed segments, with
 * the segments: asked once when the page opens, only where the widget says the choice is offered to
 * the user (the widget is configured for every menu, so it does not ask Matomo for the segments).
 */
function loadSegmentChoice() {
  return external_CoreHome_["AjaxHelper"].fetch({
    method: 'FeinwerkDataExploration.getSegmentChoice'
  }, OPTIONS);
}
function saveBody(fields) {
  return {
    name: fields.name,
    state: JSON.stringify(fields.state),
    segmentDefinition: fields.segment,
    shared: fields.shared ? '1' : '0'
  };
}
/**
 * Saved explorations can have menu entries of their own (saved reports), so Matomo's menu is read
 * again after a change succeeded, as Goals does after a goal changed. A menu
 * that cannot be reloaded never fails the change.
 */
function withMenuReload(change) {
  return change.then(result => {
    try {
      external_CoreHome_["ReportingMenuStore"].reloadMenuItems().catch(() => undefined);
    } catch (e) {
      // no reporting menu on this page: nothing to reload
    }
    return result;
  });
}
/**
 * Resolves once Matomo's menu has loaded, including a reload a change has just started. Matomo
 * cancels every running request when the page changes, so a page of the menu opened right after
 * a change waits for this first (else the page waits for the cancelled reload). Never rejects: a
 * menu that cannot be loaded leaves the page to Matomo.
 */
function menuLoaded() {
  try {
    return external_CoreHome_["ReportingMenuStore"].fetchMenuItems().then(() => undefined, () => undefined);
  } catch (e) {
    return Promise.resolve();
  }
}
function addSaved(fields) {
  return withMenuReload(external_CoreHome_["AjaxHelper"].post({
    method: 'FeinwerkDataExploration.addSavedExploration'
  }, saveBody(fields), OPTIONS));
}
function updateSaved(id, fields) {
  return withMenuReload(external_CoreHome_["AjaxHelper"].post({
    method: 'FeinwerkDataExploration.updateSavedExploration'
  }, Object.assign(Object.assign({}, saveBody(fields)), {}, {
    idSaved: String(id)
  }), OPTIONS));
}
/** Changes the menu place of a saved exploration (owner, super user, admin for a shared one). */
function setSavedMenu(id, menu) {
  return withMenuReload(external_CoreHome_["AjaxHelper"].post({
    method: 'FeinwerkDataExploration.setSavedExplorationMenu'
  }, {
    idSaved: String(id),
    menu
  }, OPTIONS));
}
function deleteSaved(id) {
  return withMenuReload(external_CoreHome_["AjaxHelper"].post({
    method: 'FeinwerkDataExploration.deleteSavedExploration'
  }, {
    idSaved: String(id)
  }, OPTIONS));
}
/** The site's goals; an empty list when they cannot be read. */
function loadGoals() {
  return external_CoreHome_["AjaxHelper"].fetch({
    method: 'Goals.getGoals',
    filter_limit: -1
  }, OPTIONS).then(goals => (goals || []).map(g => ({
    id: Number(g.idgoal),
    name: g.name
  }))).catch(() => []);
}
/**
 * Runs the exploration for the period and segment in the URL. The definition goes into the POST
 * body; idSite, period, date and segment are added by AjaxHelper.
 *
 * @param question its source and place, null on a Matomo without fast data (as below)
 */
function runExploration(state, abortController, question) {
  return external_CoreHome_["AjaxHelper"].post({
    method: 'FeinwerkDataExploration.getExploration',
    format: 'json',
    filter_limit: -1
  }, Object.assign({
    definition: JSON.stringify(toDefinition(state))
  }, questionParams(question)), Object.assign(Object.assign({}, OPTIONS), {}, {
    abortController
  }));
}
function loadArchivedExploration(idSaved, shown, abortController) {
  return external_CoreHome_["AjaxHelper"].fetch({
    method: 'FeinwerkDataExploration.getArchivedExploration',
    idSaved: String(idSaved),
    sort: shown.sort,
    sortOrder: shown.order,
    limit: String(shown.limit),
    filter_limit: -1
  }, Object.assign(Object.assign({}, OPTIONS), {}, {
    abortController
  }));
}
function loadArchivedTrend(idSaved, shown, abortController) {
  return external_CoreHome_["AjaxHelper"].fetch({
    method: 'FeinwerkDataExploration.getArchivedTrend',
    idSaved: String(idSaved),
    sort: shown.sort,
    sortOrder: shown.order,
    filter_limit: -1
  }, Object.assign(Object.assign({}, OPTIONS), {}, {
    abortController
  }));
}
/** A KPI card for the dashboard's period and segment (idSite, period, date, segment: the URL's). */
function loadKpiCard(idSaved) {
  return external_CoreHome_["AjaxHelper"].fetch({
    method: 'FeinwerkDataExploration.getKpiCard',
    idSaved: String(idSaved)
  }, OPTIONS);
}
/**
 * The exact rest of the cut table ("Others"), asked on demand: null when nothing
 * was cut. Period, date and segment from the URL as for runExploration.
 */
function runOthers(state, question) {
  return external_CoreHome_["AjaxHelper"].post({
    method: 'FeinwerkDataExploration.getOthers',
    format: 'json'
  }, // the rest of the rows needs no pivot columns
  Object.assign({
    definition: JSON.stringify(toDefinition(state, true))
  }, questionParams(question)), OPTIONS).then(result => {
    var _result$visits;
    return {
      figures: result && result.others ? Object.assign(Object.assign({}, result.others), {}, {
        fwde_visits: (_result$visits = result.visits) !== null && _result$visits !== void 0 ? _result$visits : null
      }) : null,
      asOf: result && result.asOf || ''
    };
  });
}
/**
 * The total row of the table: every metric over everything it covers, whatever rows it shows.
 * Period, date and segment from the URL as for runExploration. With unlessSlow null after a table
 * that took long, unless the server has the total already.
 */
function runTotals(state, unlessSlow, abortController, question) {
  return external_CoreHome_["AjaxHelper"].post({
    method: 'FeinwerkDataExploration.getTotals',
    format: 'json',
    unlessSlow: unlessSlow ? '1' : '0'
  }, Object.assign({
    definition: JSON.stringify(toDefinition(state, true))
  }, questionParams(question)), Object.assign(Object.assign({}, OPTIONS), {}, {
    abortController
  })).then(result => {
    var _result$visits2;
    return {
      figures: result.totals ? Object.assign(Object.assign({}, result.totals), {}, {
        fwde_visits: (_result$visits2 = result.visits) !== null && _result$visits2 !== void 0 ? _result$visits2 : null
      }) : null,
      asOf: result.asOf || ''
    };
  });
}
/**
 * Runs the funnel for the period and segment in the URL (POST body as runExploration).
 */
function runFunnel(steps, abortController) {
  return external_CoreHome_["AjaxHelper"].post({
    method: 'FeinwerkDataExploration.getFunnel',
    format: 'json',
    filter_limit: -1
  }, {
    definition: JSON.stringify(toFunnelDefinition(steps))
  }, Object.assign(Object.assign({}, OPTIONS), {}, {
    abortController
  }));
}
/**
 * The exploration with one comparison column (…__c1) and, with it, the total row and the own
 * view's shares; the page asks for each column separately.
 */
function runComparison(state, column, abortController, question) {
  return external_CoreHome_["AjaxHelper"].post({
    method: 'FeinwerkDataExploration.getExploration',
    format: 'json',
    filter_limit: -1
  }, Object.assign({
    // pivot and comparison are exclusive: the comparison wins
    definition: JSON.stringify(toDefinition(state, true)),
    comparisons: JSON.stringify([{
      segment: column.segment,
      period: column.period,
      date: column.date
    }])
  }, questionParams(question)), Object.assign(Object.assign({}, OPTIONS), {}, {
    abortController
  }));
}
/**
 * The trend: without a column the first rows of the table per day, hour or month; with a
 * comparison column the own total (line 0) and that column's total (line 1).
 */
function runTrend(state, column, abortController, question) {
  return external_CoreHome_["AjaxHelper"].post({
    method: 'FeinwerkDataExploration.getTrend',
    format: 'json',
    filter_limit: -1
  }, Object.assign({
    // the trend follows the rows, never the pivot
    definition: JSON.stringify(toDefinition(state, true)),
    comparisons: column === null ? '' : JSON.stringify([{
      segment: column.segment,
      period: column.period,
      date: column.date
    }])
  }, questionParams(question)), Object.assign(Object.assign({}, OPTIONS), {}, {
    abortController
  }));
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/ManageSavedDialog.vue?vue&type=template&id=22f8fe2d

const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_1 = {
  class: "fwde-manage"
};
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_2 = {
  key: 0,
  class: "fwde-manage__empty"
};
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_3 = {
  class: "fwde-manage__heading"
};
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_4 = {
  class: "fwde-manage__list"
};
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_5 = ["data-id"];
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_6 = {
  class: "fwde-manage__main"
};
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_7 = ["onClick"];
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_8 = {
  class: "fwde-manage__meta"
};
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_9 = {
  class: "fwde-manage__kind"
};
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_10 = {
  key: 0,
  class: "fwde-manage__owner"
};
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_11 = {
  class: "fwde-manage__changed"
};
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_12 = ["title"];
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_13 = ["aria-label", "title", "value", "disabled", "onChange"];
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_14 = {
  value: ""
};
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_15 = ["value"];
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_16 = ["title"];
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_17 = {
  class: "fwde-manage__confirm"
};
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_18 = {
  key: 0,
  class: "fwde-manage__deletehint"
};
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_19 = {
  class: "fwde-manage__confirm-buttons"
};
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_20 = ["disabled", "onClick"];
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_21 = ["disabled", "onClick"];
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_22 = ["onClick"];
const ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_23 = {
  key: 1,
  class: "fwde-manage__error",
  role: "alert"
};
function ManageSavedDialogvue_type_template_id_22f8fe2d_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_1, [!_ctx.groups.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_2, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ManageEmpty')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.groups, group => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("section", {
      key: group.key,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(['fwde-manage__group', `fwde-manage__${group.key}`])
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("h3", ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_3, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(group.heading)), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("ul", ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_4, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(group.items, item => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
        key: item.id,
        class: "fwde-manage__item",
        "data-id": item.id
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_6, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
        type: "button",
        class: "fwde-manage__name",
        onClick: $event => _ctx.$emit('open', item.id)
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(item.name), 9, ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_7), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_8, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_9, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.kindText(item, group.key)), 1), group.key === 'others' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_10, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ManageBy', _ctx.ownerName(item.owner))), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.historyText(item) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
        key: 1,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(['fwde-manage__history', {
          'fwde-manage__history--short': _ctx.isShort(item)
        }])
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.historyText(item)), 3)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_11, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.changedText(item)), 1)]), _ctx.savedDescription(item) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
        key: 0,
        class: "fwde-manage__description",
        title: _ctx.savedDescription(item)
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.savedDescription(item)), 9, ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_12)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", {
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(['fwde-manage__controls', {
          'fwde-manage__controls--asks': _ctx.confirming === item.id
        }])
      }, [item.kind === 'table' && _ctx.menuSections.length && _ctx.confirming !== item.id ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: 0
      }, [item.canPlace && _ctx.place ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("select", {
        key: 0,
        class: "browser-default fwde-select fwde-manage__menu",
        "aria-label": _ctx.translate('FeinwerkDataExploration_ShowInMenu'),
        title: _ctx.translate('FeinwerkDataExploration_ShowInMenu'),
        value: item.menu || '',
        disabled: _ctx.busy,
        onChange: $event => _ctx.changePlace(item, $event)
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("option", ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_14, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_MenuNone')), 1), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.menuSections, section => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("option", {
          key: section.id,
          value: section.id
        }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(section.name), 9, ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_15);
      }), 128))], 40, ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_13)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
        key: 1,
        class: "fwde-manage__place",
        title: _ctx.translate('FeinwerkDataExploration_ShowInMenu')
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sectionName(item.menu)), 9, ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_16))], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.confirming === item.id ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: 1
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_17, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(item.shared ? 'FeinwerkDataExploration_ManageSharedConfirm' : 'FeinwerkDataExploration_SavedDeleteConfirm', item.name)) + " ", 1), item.kind !== 'funnel' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_18, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_DeleteAlsoRemoves')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_19, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
        type: "button",
        class: "fwde-button fwde-manage__confirm-no",
        disabled: _ctx.busy,
        onClick: $event => _ctx.ask(null, item.id)
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('General_Cancel')), 9, ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_20), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
        type: "button",
        class: "fwde-button fwde-manage__confirm-yes",
        disabled: _ctx.busy,
        onClick: $event => _ctx.confirmDelete(item)
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('General_Delete')), 9, ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_21)])], 64)) : item.canDelete ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
        key: 2,
        type: "button",
        class: "fwde-button fwde-manage__delete",
        onClick: $event => _ctx.ask(item.id, item.id)
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('General_Delete')), 9, ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_22)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 2)], 8, ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_5);
    }), 128))])], 2);
  }), 128)), _ctx.error ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", ManageSavedDialogvue_type_template_id_22f8fe2d_hoisted_23, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.error), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ManageSavedDialog.vue?vue&type=template&id=22f8fe2d

// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/archiveShape.ts

/**
 * Archived saved explorations. The parts of a saved state that shape the
 * archived data, as the server's version (Archive/ArchivedExploration.php): dimensions, metrics,
 * filters, goal, pivot dimension and segment. How it is shown (sort, row limit, view, chart, menu
 * place, pivot limit) keeps the archive and its history.
 */
const SHAPE_KEYS = ['fwdeDims', 'fwdeMetrics', 'fwdeFilters', 'fwdeMatch', 'fwdeGoal', 'fwdePivot'];
function archiveShape(state, segment) {
  return JSON.stringify([...SHAPE_KEYS.map(key => {
    var _state$key;
    return String((_state$key = state[key]) !== null && _state$key !== void 0 ? _state$key : '');
  }), segment || '']);
}
/** the count that cannot be added up across days (StoredMetrics::addsUpAcrossDays in PHP) */
const UNIQUE_VISITORS = 'nb_uniq_visitors';
/**
 * Whether Matomo archives a table with these metrics and conditions, as the server decides it
 * (Archive/ArchivedExploration.php): not with unique visitors alone, nor with a condition on them,
 * nor when only fast data answers it. The website's limit of archived explorations is another
 * matter.
 */
function archivable(state) {
  return !needsFastData(state) && state.metrics.some(id => id !== UNIQUE_VISITORS) && !state.filters.some(filter => filter.target === UNIQUE_VISITORS);
}
/**
 * What the page offers for a period an exploration cannot cover: the report of an archived one,
 * opened from its menu place ("open"); placed under Explorations and opened in one click for who
 * may change its place ("show"); else the hint to give it one when saving ("place"); nothing for
 * others, nor while the page shows a changed setup (the report holds the saved one).
 */
function archivedReportHint(saved, changed = false) {
  if (!saved || !saved.archived || saved.kind !== 'table' || changed) {
    return '';
  }
  if (saved.menu) {
    return 'open';
  }
  return saved.canPlace ? 'show' : 'place';
}
/**
 * Matomo's hash for the exploration's report page. The report applies the exploration's own
 * segment itself, so the page's segment goes when it is that one (it would count twice: the report
 * then runs live and refuses long periods); another segment stays and narrows the report, as on
 * the report page.
 */
function reportPageHash(hash, saved, menu) {
  const next = Object.assign(Object.assign({}, hash), {}, {
    category: menu,
    subcategory: `fwdeSaved${saved.id}`
  });
  const own = saved.segment || '';
  if (own !== '' && String(hash.segment || '') === own) {
    next.segment = '';
  }
  return next;
}
/**
 * Whether the page may show the saved exploration's archived result for a period it refuses: an
 * archived table without a pivot, nothing compared, and a setup that keeps what shapes its archive
 * (sort, row limit and view do not change it).
 */
function archivedResultFits(saved, shapeChanged, comparing) {
  return !!saved && !!saved.archived && saved.kind === 'table' && !shapeChanged && !comparing && String((saved.state || {}).fwdePivot || '') === '';
}
/**
 * The first day a changed archived exploration's history reaches again, for the save panel's
 * warning: '' while the shape is unchanged, for explorations that are not archived, and when
 * nothing is lost (`from` null: archiving off or a young website).
 *
 * @param shapeChanged the setup changes what the archive holds, compared on the normalized
 *   setups (saved.ts archiveShapeChanged), so an older saved form does not count as a change
 */
function historyLostFrom(saved, shapeChanged, from) {
  if (!saved || !saved.archived || !from) {
    return '';
  }
  return shapeChanged ? from : '';
}
/**
 * The page still shows the saved exploration it placed in the menu: opening its report then is
 * what the user asked for; after they left or opened another one it would pull them away.
 */
function stillShowing(id, hash, unmounted) {
  var _hash$fwdeSaved;
  return !unmounted && String((_hash$fwdeSaved = hash.fwdeSaved) !== null && _hash$fwdeSaved !== void 0 ? _hash$fwdeSaved : '') === String(id);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/saved.ts



const COMPARES = ['none', 'previous', 'weekday', 'average4'];
const LINES = [0, 7, 30];
const CHANGES = ['percent', 'absolute'];
/** a card's own keys, next to its exploration's */
const CARD_KEYS = ['fwdeKpiMetric', 'fwdeKpiCompare', 'fwdeKpiLine', 'fwdeKpiChange'];
const TABLE_KEYS = ['fwdeDims', 'fwdeMetrics', 'fwdeGoal', 'fwdeSort', 'fwdeOrder', 'fwdeLimit', 'fwdeFilters', 'fwdeView', 'fwdeChart', 'fwdeChartType', 'fwdeMatch', 'fwdePivot', 'fwdePivotLimit',
// long values in full
'fwdeFull'];
/** The hash keys of each kind of exploration. */
const KIND_KEYS = {
  table: TABLE_KEYS,
  funnel: ['fwdeSteps'],
  kpi: TABLE_KEYS.concat(CARD_KEYS)
};
/** Every key a saved exploration may set (fwdeKind: 'funnel' or 'kpi', absent for tables). */
const STATE_KEYS = [...KIND_KEYS.table, 'fwdeKind', ...KIND_KEYS.funnel, ...CARD_KEYS];
/** The page (Matomo subcategory) of each kind: a KPI card opens as its exploration. */
const SUBCATEGORY = {
  table: 'FeinwerkDataExploration_FreeFormTable',
  funnel: 'FeinwerkDataExploration_Funnel',
  kpi: 'FeinwerkDataExploration_FreeFormTable'
};
function savedKind(saved) {
  if (saved.state.fwdeKind === 'funnel') {
    return 'funnel';
  }
  return saved.state.fwdeKind === 'kpi' ? 'kpi' : 'table';
}
/** A card's state: its exploration's (without a menu place, a card has none) plus its settings. */
function withCard(state, card) {
  const rest = Object.assign({}, state);
  delete rest.fwdeMenu;
  return Object.assign(Object.assign({}, rest), {}, {
    fwdeKind: 'kpi',
    fwdeKpiMetric: card.metric,
    fwdeKpiCompare: card.compare,
    fwdeKpiLine: String(card.line),
    fwdeKpiChange: card.change
  });
}
/**
 * The save panel's start for a card: a saved card's settings (a metric the exploration no longer
 * has: its first one), the defaults otherwise.
 */
function cardDefaults(current, metricIds) {
  const state = current && savedKind(current) === 'kpi' ? current.state : {};
  const compare = COMPARES.find(c => c === state.fwdeKpiCompare) || 'average4';
  const line = LINES.includes(Number(state.fwdeKpiLine)) && state.fwdeKpiLine !== undefined ? Number(state.fwdeKpiLine) : 7;
  return {
    saveAs: current && savedKind(current) === 'kpi' ? 'kpi' : 'table',
    card: {
      metric: metricIds.includes(state.fwdeKpiMetric) ? state.fwdeKpiMetric : metricIds[0] || '',
      compare,
      line,
      change: CHANGES.find(c => c === state.fwdeKpiChange) || 'percent'
    }
  };
}
/**
 * The hash that opens a saved exploration on its page: the state of its kind (every other state
 * key emptied), its segment, its id and the page. The state is checked like any link when the page
 * reads it.
 */
function savedHashParams(saved) {
  const kind = savedKind(saved);
  // a card opens as its exploration: its own keys stay out of the link
  const linkKeys = KIND_KEYS[kind === 'kpi' ? 'table' : kind];
  const params = {};
  STATE_KEYS.forEach(key => {
    const value = saved.state[key];
    params[key] = linkKeys.includes(key) && typeof value === 'string' ? value : '';
  });
  params.segment = saved.segment || '';
  params.fwdeSaved = String(saved.id);
  params.subcategory = SUBCATEGORY[kind];
  return params;
}
/** The part of the page's hash parameters a save stores; a funnel also stores its kind. */
function stateToSave(params, kind = 'table') {
  const state = kind === 'funnel' ? {
    fwdeKind: 'funnel'
  } : {};
  KIND_KEYS[kind].forEach(key => {
    if (typeof params[key] === 'string' && params[key] !== '') {
      state[key] = params[key];
    }
  });
  return state;
}
/**
 * Whether the funnel page shows other steps or another segment than the saved funnel: both step
 * lists are read like a link.
 */
function funnelDiffersFromSaved(saved, currentSteps, currentSegment, goalIds, maxSteps) {
  const normalized = value => toStepsParam(parseSteps(value, goalIds, maxSteps));
  return normalized(currentSteps) !== normalized(saved.state.fwdeSteps) || (saved.segment || '') !== (currentSegment || '');
}
/** The user's own explorations and those shared by others, each in the API's order (by name). */
function groupSaved(list, login) {
  return {
    mine: list.filter(s => s.owner === login),
    shared: list.filter(s => s.owner !== login)
  };
}
/**
 * What the manage panel lists: the user's own explorations, and the ones shared by others that
 * the user may change (delete or place in the menu: admins of the website).
 */
function manageGroups(list, login) {
  return {
    // an empty owner (a deleted user's, kept for everyone) is nobody's own
    mine: list.filter(item => item.owner !== '' && item.owner === login),
    others: list.filter(item => (item.owner === '' || item.owner !== login) && item.shared && (item.canDelete || item.canPlace))
  };
}
/**
 * The saved exploration the link points to (fwdeSaved), or null; with a kind, only one of that
 * kind (Matomo's menu keeps the hash, so a table's id can reach the funnel page and the reverse).
 */
function findSaved(list, id, kind = null) {
  if (!id) {
    return null;
  }
  const found = list.find(s => String(s.id) === String(id)) || null;
  const kinds = kind === null || Array.isArray(kind) ? kind : [kind];
  return found && kinds && !kinds.includes(savedKind(found)) ? null : found;
}
/** where a new saved exploration shows as a report */
const DEFAULT_MENU = 'FeinwerkDataExploration_Explorations';
/** The longest description of a saved exploration, in characters (as the server checks it). */
const MAX_DESCRIPTION = 500;
/** What a saved exploration says about itself (plain text, '' without a description). */
function savedDescription(saved) {
  const text = saved.state ? saved.state.fwdeDescription : '';
  return typeof text === 'string' ? text : '';
}
/**
 * What the save dialog starts with: the open exploration's name and visibility when the user may
 * change it; a copy of someone else's exploration starts private, and so does every exploration
 * of a user who may not share (no write access).
 */
function dialogDefaults(current, suggestedName, canShare) {
  // a copy of someone else's exploration keeps its description, as copies to other websites do
  const description = current ? savedDescription(current) : '';
  if (current && current.canEdit) {
    return {
      name: current.name,
      shared: canShare && current.shared,
      menu: current.menu || '',
      description
    };
  }
  return {
    name: (current ? current.name : suggestedName).slice(0, 100),
    shared: false,
    menu: DEFAULT_MENU,
    description
  };
}
/** The saved state with its description (never in the page's link), trimmed; none when empty. */
function withDescription(state, description) {
  const text = description.trim();
  return text ? Object.assign(Object.assign({}, state), {}, {
    fwdeDescription: text
  }) : state;
}
/** The saved state with the choice to archive it for segments (never part of the page's link). */
function withArchiveSegments(state, chosen) {
  return chosen ? Object.assign(Object.assign({}, state), {}, {
    fwdeArchiveSegments: '1'
  }) : state;
}
/** The saved state with its menu place (never part of the page's link). */
function withMenu(state, menu) {
  return menu ? Object.assign(Object.assign({}, state), {}, {
    fwdeMenu: menu
  }) : state;
}
/**
 * Whether the page shows something other than the saved exploration (a later change, or an older
 * link): both states are read like a link, so defaults and removed dimensions compare alike.
 */
function differsFromSaved(saved, currentParams, currentSegment, catalog, limits) {
  const normalized = params => JSON.stringify(stateToSave(toHashParams(parseState(params, catalog, limits))));
  return normalized(currentParams) !== normalized(saved.state) || (saved.segment || '') !== (currentSegment || '');
}
/**
 * The page's setup no longer holds what the saved exploration's archive holds (dimensions,
 * metrics, filters, goal, pivot, segment); sort, row limit and view keep it.
 */
function archiveShapeChanged(saved, currentParams, currentSegment, catalog, limits) {
  const normalized = params => stateToSave(toHashParams(parseState(params, catalog, limits)));
  return archiveShape(normalized(currentParams), currentSegment || '') !== archiveShape(normalized(saved.state), saved.segment || '');
}
/** A link that names a saved exploration but carries none of its settings (e.g. a bookmark). */
function linkNamesOnlySaved(hash) {
  return !!hash.fwdeSaved && STATE_KEYS.every(key => !hash[key]);
}
function copySupport(core) {
  const store = core.EntityDuplicatorStore;
  if (!core.EntityDuplicatorAction || !core.EntityDuplicatorModal || !store || typeof store.buildStoreInstance !== 'function') {
    return null;
  }
  const build = store.buildStoreInstance;
  return {
    action: core.EntityDuplicatorAction,
    modal: core.EntityDuplicatorModal,
    buildStore: (entityType, adapter) => build.call(store, entityType, adapter)
  };
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ownerName.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/**
 * Who a saved exploration belongs to, as shown: its owner's login, or for a shared exploration
 * kept without an owner (its owner was deleted and no super user could take it) "a deleted user".
 */
function ownerName(owner) {
  return owner || Object(external_CoreHome_["translate"])('FeinwerkDataExploration_OwnerDeleted');
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/ManageSavedDialog.vue?vue&type=script&lang=ts





/* harmony default export */ var ManageSavedDialogvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    saved: {
      type: Array,
      required: true
    },
    /** deletes one exploration; rejects with an Error whose message the dialog shows */
    remove: {
      type: Function,
      required: true
    },
    /** changes a shared exploration's menu place (admins of the website may as well) */
    place: {
      type: Function,
      default: null
    },
    menuSections: {
      type: Array,
      default: () => []
    },
    /** the user's login: their own explorations come first, under "My explorations" */
    login: {
      type: String,
      default: ''
    }
  },
  emits: ['deleted', 'placed', 'open'],
  data() {
    return {
      confirming: null,
      busy: false,
      error: ''
    };
  },
  computed: {
    /** the sections with something in them: mine, then the shared ones of others I may change */
    groups() {
      const {
        mine,
        others
      } = manageGroups(this.saved, this.login);
      const groups = [{
        key: 'mine',
        heading: 'FeinwerkDataExploration_MyExplorations',
        items: mine
      }, {
        key: 'others',
        heading: 'FeinwerkDataExploration_SharedByOthers',
        items: others
      }];
      return groups.filter(group => group.items.length > 0);
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    ownerName: ownerName,
    savedDescription: savedDescription,
    /** the kind; among my own ones also whether it is shared (all of the others' ones are) */
    kindText(item, group) {
      const kind = Object(external_CoreHome_["translate"])(this.kindKey(item));
      return group === 'mine' && item.shared ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_SavedShared', kind) : kind;
    },
    /** how far back a table's report reaches, or why it covers only a short period; '' else */
    historyText(item) {
      const {
        history
      } = item;
      if (!history) {
        return '';
      }
      const from = history.from ? formatDate(history.from, external_CoreHome_["Matomo"].language) : '';
      switch (history.state) {
        case 'archived':
          return from ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ManageHistoryFrom', from) : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ManageHistoryArchived');
        case 'building':
          return from ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ManageHistoryBuildingFrom', from) : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ManageHistoryBuilding');
        case 'cap':
          return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ManageHistoryCap', String(history.limit));
        case 'live':
          return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ManageHistoryLive');
        case 'fast':
          return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ManageHistoryFast');
        case 'off':
          return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ManageHistoryOff');
        default:
          return '';
      }
    },
    /** not archived and calculated live: its report covers only short periods */
    isShort(item) {
      return !!item.history && ['cap', 'live', 'off'].includes(item.history.state);
    },
    changedText(item) {
      return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ManageChanged',
      // the API's time is UTC: the user's own day (a change at 00:30 in Berlin is that day)
      formatDate(localDay(item.updated), external_CoreHome_["Matomo"].language));
    },
    kindKey(item) {
      if (item.kind === 'funnel') {
        return 'FeinwerkDataExploration_Funnel';
      }
      return item.kind === 'kpi' ? 'FeinwerkDataExploration_SaveAsKpiCard' : 'FeinwerkDataExploration_FreeFormTable';
    },
    /**
     * Shows or hides the confirmation of one row; the focus goes along (to the confirmation's
     * Cancel, so Enter never deletes by accident, or back to the row's "Delete"), so it never
     * falls out of the panel.
     */
    ask(confirming, id) {
      this.confirming = confirming;
      this.$nextTick(() => {
        const row = this.$el.querySelector(`[data-id="${id}"]`);
        const target = row ? row.querySelector(confirming === null ? '.fwde-manage__delete' : '.fwde-manage__confirm-no') : null;
        if (target) {
          target.focus();
        }
      });
    },
    sectionName(menu) {
      const section = this.menuSections.find(s => s.id === menu);
      return section ? section.name : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_MenuNone');
    },
    changePlace(item, event) {
      const menu = event.target.value;
      this.busy = true;
      this.error = '';
      this.place(item.id, menu).then(() => {
        this.$emit('placed', item.id);
      }).catch(e => {
        this.error = e instanceof Error ? e.message : String(e);
      }).finally(() => {
        this.busy = false;
      });
    },
    confirmDelete(item) {
      this.busy = true;
      this.error = '';
      this.remove(item.id).then(() => {
        this.confirming = null;
        this.$emit('deleted', item.id);
      }).catch(e => {
        this.error = e instanceof Error ? e.message : String(e);
      }).finally(() => {
        this.busy = false;
      });
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ManageSavedDialog.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ManageSavedDialog.vue



ManageSavedDialogvue_type_script_lang_ts.render = ManageSavedDialogvue_type_template_id_22f8fe2d_render

/* harmony default export */ var ManageSavedDialog = (ManageSavedDialogvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/SavedPicker.vue?vue&type=script&lang=ts







const {
  translate: SavedPickervue_type_script_lang_ts_translate
} = external_CoreHome_;
/* harmony default export */ var SavedPickervue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    ManageSavedDialog: ManageSavedDialog,
    SidePanel: SidePanel
  },
  props: {
    saved: {
      type: Array,
      required: true
    },
    current: {
      type: Object,
      default: null
    },
    login: {
      type: String,
      required: true
    },
    /** write access on some website: Matomo's copy dialog lists only those */
    canCopy: {
      type: Boolean,
      default: false
    },
    /** Matomo's sections a saved exploration can show in as a report */
    menuSections: {
      type: Array,
      default: () => []
    }
  },
  emits: ['open', 'deleted', 'changed'],
  data() {
    return {
      managing: false
    };
  },
  computed: {
    groups() {
      return groupSaved(this.saved, this.login);
    },
    /** only while something can be managed: own ones, or shared ones an admin may change */
    showManage() {
      const {
        mine,
        others
      } = manageGroups(this.saved, this.login);
      return mine.length + others.length > 0;
    },
    /** null on Matomo before 5.14: no copy action */
    copy() {
      return copySupport(external_CoreHome_);
    },
    copyStore() {
      return this.copy ? this.copy.buildStore(SavedPickervue_type_script_lang_ts_translate('FeinwerkDataExploration_SavedExplorationEntity'), {
        method: 'FeinwerkDataExploration.copySavedExploration'
      }) : null;
    }
  },
  methods: {
    /** the manage dialog's delete, with Matomo's error text as the message */
    removeSaved(id) {
      return deleteSaved(id).catch(e => {
        throw new Error(errorText(e));
      });
    },
    /** the manage dialog's menu place, with Matomo's error text as the message */
    placeSaved(id, menu) {
      return setSavedMenu(id, menu).catch(e => {
        throw new Error(errorText(e));
      });
    },
    translate: SavedPickervue_type_script_lang_ts_translate,
    ownedBy(saved) {
      return SavedPickervue_type_script_lang_ts_translate('FeinwerkDataExploration_SavedBy', this.displayName(saved), ownerName(saved.owner));
    },
    /** funnels and KPI cards are named as such; tables by their name */
    displayName(saved) {
      const kind = savedKind(saved);
      if (kind === 'funnel') {
        return SavedPickervue_type_script_lang_ts_translate('FeinwerkDataExploration_SavedFunnel', saved.name);
      }
      return kind === 'kpi' ? SavedPickervue_type_script_lang_ts_translate('FeinwerkDataExploration_SavedKpiCard', saved.name) : saved.name;
    },
    onChange(event) {
      const id = event.target.value;
      this.$emit('open', this.saved.find(s => String(s.id) === id) || null);
    },
    /** a name in the manage panel: the panel closes and the exploration opens as from the list */
    openFromManage(id) {
      this.managing = false;
      this.$emit('open', this.saved.find(s => s.id === id) || null);
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SavedPicker.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SavedPicker.vue



SavedPickervue_type_script_lang_ts.render = SavedPickervue_type_template_id_3689dbd7_render

/* harmony default export */ var SavedPicker = (SavedPickervue_type_script_lang_ts);
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/dailySum.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

const UNIQUE = 'nb_uniq_visitors';
const DAILY_SUM = 'sum_daily_nb_uniq_visitors';
/**
 * Unique visitors cannot be added up across days, so a saved report leaves them out of long
 * periods; "Unique visitors (daily sum)" adds up. Offered while unique visitors are chosen without
 * the daily sum, the catalogue has it, one more metric fits and the page would not refuse it
 * (`reasons`, as the metric picker has them); null otherwise. Named as the table names them
 * (`actionScope`: an action dimension or metric is chosen).
 */
function dailySumOffer(metricIds, catalog, options = {}) {
  if (!metricIds.includes(UNIQUE) || metricIds.includes(DAILY_SUM) || metricIds.length >= (options.maxMetrics || LIVE_LIMITS.metrics) || options.reasons && options.reasons[DAILY_SUM]) {
    return null;
  }
  const shown = metric => options.actionScope && metric.nameInActionScope ? metric.nameInActionScope : metric.name;
  const unique = catalog.find(m => m.id === UNIQUE);
  const daily = catalog.find(m => m.id === DAILY_SUM);
  return unique && daily ? {
    name: shown(daily),
    replaces: shown(unique)
  } : null;
}
/** The metrics with the daily sum right after unique visitors (unchanged when it is there). */
function withDailySum(metricIds) {
  if (metricIds.includes(DAILY_SUM)) {
    return metricIds;
  }
  const at = metricIds.indexOf(UNIQUE);
  return at < 0 ? [...metricIds, DAILY_SUM] : [...metricIds.slice(0, at + 1), DAILY_SUM, ...metricIds.slice(at + 1)];
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/archivedView.ts

/** notes that say why the archive answers without rows */
const EXPLAIN_EMPTY = ['history_pending', 'archive_coverage', 'archive_memory', 'raw_data'];
/** notes that stay beside the pending box: it does not say them */
const BESIDE_PENDING = ['archive_memory', 'raw_data'];
/**
 * The archived result's boxes. An archive without rows while its history is being built says so
 * once (the report's own pending text), with only the notes that add something; otherwise the
 * source line and every note. The generic empty line stays where no note explains the empty
 * result (a left-out metric or a number condition does not).
 */
function archivedLayout(rowCount, notes) {
  const pending = notes.find(note => note.type === 'history_pending');
  const earlier = notes.find(note => note.type === 'earlier_counting');
  if (rowCount === 0 && pending) {
    return {
      source: false,
      pending: pending.text,
      earlier: null,
      notes: notes.filter(note => BESIDE_PENDING.includes(note.type)),
      emptyLine: false
    };
  }
  // figures of only a part of the period lack the others: the first of the warnings
  const isPart = !!earlier && (!!earlier.covers || !!earlier.newDays);
  const others = notes.filter(note => note !== earlier);
  return {
    source: true,
    pending: '',
    earlier: isPart ? null : earlier || null,
    notes: isPart && earlier ? [earlier, ...others] : others,
    emptyLine: rowCount === 0 && !notes.some(note => EXPLAIN_EMPTY.includes(note.type))
  };
}
/**
 * The left-out note's way out: add the daily sum and save, for who may change the exploration,
 * while unique visitors are left out and the daily sum can be added (`offer`, as the save panel
 * has it).
 */
function offersDailySum(saved, leftOut, offer) {
  return !!saved && saved.canEdit && !!offer && leftOut.includes('nb_uniq_visitors');
}
/**
 * The way back after a change the archive does not hold: the saved setup (with the page's period),
 * offered while the period is refused and the saved setup would show from the archive.
 */
function offersSavedSetup(saved, changed, comparing, refused) {
  return refused && changed && archivedResultFits(saved, false, comparing);
}
/**
 * Wide screens: the archived view starts with the setup folded (each control in it would leave
 * the view), without touching the remembered choice. When the view ends, a folded setup takes the
 * remembered choice again (the view's own toggles last for the view); a setup the user opened
 * stays open.
 *
 * @param remembered the remembered choice (folded or not)
 */
function foldOnArchived(wasArchived, isArchived, fold, remembered) {
  if (!wasArchived && isArchived) {
    return fold.folded ? fold : {
      folded: true,
      auto: true
    };
  }
  if (wasArchived && !isArchived) {
    return {
      folded: fold.folded && remembered,
      auto: false
    };
  }
  return fold;
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/SaveDialog.vue?vue&type=template&id=bcdd5b8c

const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_1 = {
  class: "fwde-savedialog"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_2 = ["aria-expanded", "disabled", "title"];
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_3 = {
  key: 0,
  class: "fwde-savedialog__note"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_4 = {
  class: "fwde-field__label",
  for: "fwde-savedialog-name"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_5 = {
  key: 1,
  class: "fwde-savedialog__kind"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_6 = {
  class: "fwde-field__label"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_7 = {
  key: 2,
  class: "fwde-savedialog__card"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_8 = {
  class: "fwde-field__label",
  for: "fwde-savedialog-kpimetric"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_9 = ["value"];
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_10 = {
  class: "fwde-field__label",
  for: "fwde-savedialog-kpicompare"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_11 = ["value"];
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_12 = {
  key: 0,
  id: "fwde-savedialog-kpicompare-help",
  class: "fwde-savedialog__help"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_13 = {
  class: "fwde-field__label"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_14 = {
  class: "fwde-field__label"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_15 = {
  key: 3,
  class: "fwde-savedialog__place"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_16 = {
  class: "fwde-field__label",
  for: "fwde-savedialog-menu"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_17 = {
  value: ""
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_18 = ["value"];
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_19 = {
  key: 0,
  class: "fwde-savedialog__dailysum",
  role: "note"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_20 = ["disabled"];
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_21 = {
  class: "fwde-savedialog__visibility"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_22 = {
  class: "fwde-field__label"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_23 = {
  class: "fwde-savedialog__option"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_24 = {
  class: "fwde-list__label"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_25 = ["disabled"];
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_26 = {
  class: "fwde-list__label"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_27 = {
  key: 0,
  class: "fwde-savedialog__note"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_28 = ["aria-expanded"];
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_29 = {
  class: "fwde-savedialog__more-mark",
  "aria-hidden": "true"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_30 = {
  id: "fwde-savedialog-more",
  class: "fwde-savedialog__morebody"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_31 = {
  class: "fwde-field__label",
  for: "fwde-savedialog-description"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_32 = ["maxlength"];
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_33 = {
  id: "fwde-savedialog-description-help",
  class: "fwde-savedialog__help"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_34 = {
  key: 0,
  class: "fwde-savedialog__segments"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_35 = ["disabled"];
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_36 = {
  class: "fwde-list__label"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_37 = {
  id: "fwde-savedialog-segments-help",
  class: "fwde-savedialog__help fwde-savedialog__segments-help"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_38 = {
  key: 1,
  class: "fwde-savedialog__help"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_39 = {
  key: 4,
  class: "fwde-savedialog__error",
  role: "alert"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_40 = {
  key: 5,
  class: "fwde-savedialog__delete"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_41 = ["disabled"];
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_42 = {
  key: 0,
  class: "fwde-savedialog__deletehint"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_43 = ["disabled"];
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_44 = {
  key: 6,
  class: "alert alert-warning fwde-savedialog__history",
  role: "note"
};
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_45 = ["type", "form", "disabled"];
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_46 = ["type", "form", "disabled"];
const SaveDialogvue_type_template_id_bcdd5b8c_hoisted_47 = ["disabled"];
function SaveDialogvue_type_template_id_bcdd5b8c_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_SegmentedSwitch = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SegmentedSwitch");
  const _component_SidePanel = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SidePanel");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    ref: "toggle",
    type: "button",
    class: "fwde-button fwde-savedialog__toggle",
    "aria-haspopup": "dialog",
    "aria-expanded": _ctx.open ? 'true' : 'false',
    disabled: !!_ctx.blocked,
    title: _ctx.blocked || undefined,
    onClick: _cache[0] || (_cache[0] = (...args) => _ctx.toggle && _ctx.toggle(...args))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('General_Save')), 9, SaveDialogvue_type_template_id_bcdd5b8c_hoisted_2), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_SidePanel, {
    open: _ctx.open,
    title: _ctx.translate('FeinwerkDataExploration_SaveExploration'),
    "close-label": _ctx.translate('General_Close'),
    size: "narrow",
    "scope-class": "fwde-page fwde-savepanel",
    "onUpdate:open": _ctx.onPanel
  }, {
    footer: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "btn btn-outline fwde-savedialog__cancel",
      onClick: _cache[18] || (_cache[18] = $event => _ctx.close())
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('General_Cancel')), 1), _ctx.canChange ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 0
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: _ctx.historyLostFrom ? 'submit' : 'button',
      form: _ctx.historyLostFrom ? 'fwde-savedialog-form' : undefined,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])([_ctx.historyLostFrom ? 'btn fwci-primary' : 'btn btn-outline', "fwde-savedialog__asnew"]),
      disabled: _ctx.busy,
      onClick: _cache[19] || (_cache[19] = $event => _ctx.historyLostFrom ? undefined : _ctx.save(true))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SaveAsNew')), 11, SaveDialogvue_type_template_id_bcdd5b8c_hoisted_45), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: _ctx.historyLostFrom ? 'button' : 'submit',
      form: _ctx.historyLostFrom ? undefined : 'fwde-savedialog-form',
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])([_ctx.historyLostFrom ? 'btn btn-outline' : 'btn fwci-primary', "fwde-savedialog__changes"]),
      disabled: _ctx.busy,
      onClick: _cache[20] || (_cache[20] = $event => _ctx.historyLostFrom ? _ctx.save(false) : undefined)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SaveChanges')), 11, SaveDialogvue_type_template_id_bcdd5b8c_hoisted_46)], 64)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 1,
      type: "submit",
      form: "fwde-savedialog-form",
      class: "btn fwci-primary fwde-savedialog__new",
      disabled: _ctx.busy
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('General_Save')), 9, SaveDialogvue_type_template_id_bcdd5b8c_hoisted_47))]),
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("form", {
      id: "fwde-savedialog-form",
      class: "fwde-savedialog__form",
      onSubmit: _cache[17] || (_cache[17] = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withModifiers"])($event => _ctx.save(!_ctx.canChange || !!_ctx.historyLostFrom), ["prevent"]))
    }, [_ctx.current && !_ctx.current.canEdit ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_3, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SavedNotYours', _ctx.ownerName(_ctx.current.owner))), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("label", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_4, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SavedName')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withDirectives"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("input", {
      id: "fwde-savedialog-name",
      ref: "name",
      "onUpdate:modelValue": _cache[1] || (_cache[1] = $event => _ctx.name = $event),
      type: "text",
      class: "browser-default fwde-input",
      maxlength: "100",
      required: ""
    }, null, 512), [[external_commonjs_vue_commonjs2_vue_root_Vue_["vModelText"], _ctx.name]]), _ctx.metrics.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_5, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_6, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SaveAs')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_SegmentedSwitch, {
      options: _ctx.kindOptions,
      "model-value": _ctx.saveAs,
      label: _ctx.translate('FeinwerkDataExploration_SaveAs'),
      "onUpdate:modelValue": _cache[2] || (_cache[2] = $event => _ctx.saveAs = $event)
    }, null, 8, ["options", "model-value", "label"])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.saveAs === 'kpi' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_7, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("label", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_8, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_KpiMetric')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withDirectives"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("select", {
      id: "fwde-savedialog-kpimetric",
      "onUpdate:modelValue": _cache[3] || (_cache[3] = $event => _ctx.card.metric = $event),
      class: "browser-default fwde-select"
    }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.metrics, metric => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("option", {
        key: metric.id,
        value: metric.id
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(metric.name), 9, SaveDialogvue_type_template_id_bcdd5b8c_hoisted_9);
    }), 128))], 512), [[external_commonjs_vue_commonjs2_vue_root_Vue_["vModelSelect"], _ctx.card.metric]]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("label", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_10, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_KpiCompare')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withDirectives"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("select", {
      id: "fwde-savedialog-kpicompare",
      "onUpdate:modelValue": _cache[4] || (_cache[4] = $event => _ctx.card.compare = $event),
      class: "browser-default fwde-select",
      "aria-describedby": "fwde-savedialog-kpicompare-help"
    }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.compareOptions, option => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("option", {
        key: option.value,
        value: option.value
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(option.label), 9, SaveDialogvue_type_template_id_bcdd5b8c_hoisted_11);
    }), 128))], 512), [[external_commonjs_vue_commonjs2_vue_root_Vue_["vModelSelect"], _ctx.card.compare]]), _ctx.card.compare !== 'none' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_12, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.compareHelp), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_13, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_KpiLine')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_SegmentedSwitch, {
      options: _ctx.lineOptions,
      "model-value": String(_ctx.card.line),
      label: _ctx.translate('FeinwerkDataExploration_KpiLine'),
      "onUpdate:modelValue": _cache[5] || (_cache[5] = $event => _ctx.card.line = Number($event))
    }, null, 8, ["options", "model-value", "label"]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_14, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_KpiChange')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_SegmentedSwitch, {
      options: _ctx.changeOptions,
      "model-value": _ctx.card.change,
      label: _ctx.translate('FeinwerkDataExploration_KpiChange'),
      "onUpdate:modelValue": _cache[6] || (_cache[6] = $event => _ctx.card.change = $event)
    }, null, 8, ["options", "model-value", "label"])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.menuSections.length && _ctx.saveAs !== 'kpi' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_15, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("label", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_16, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ShowInMenu')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withDirectives"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("select", {
      id: "fwde-savedialog-menu",
      "onUpdate:modelValue": _cache[7] || (_cache[7] = $event => _ctx.menu = $event),
      class: "browser-default fwde-select fwde-savedialog__menu"
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("option", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_17, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_MenuNone')), 1), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.menuSections, section => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("option", {
        key: section.id,
        value: section.id
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(section.name), 9, SaveDialogvue_type_template_id_bcdd5b8c_hoisted_18);
    }), 128))], 512), [[external_commonjs_vue_commonjs2_vue_root_Vue_["vModelSelect"], _ctx.menu]]), _ctx.dailySum && _ctx.menu ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_19, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SaveDailySumHint', _ctx.dailySum.replaces, _ctx.dailySum.name)) + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwde-button fwde-savedialog__dailysum-add",
      disabled: _ctx.busy,
      onClick: _cache[8] || (_cache[8] = (...args) => _ctx.addDailySum && _ctx.addDailySum(...args))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SaveDailySumAdd', _ctx.dailySum.name)), 9, SaveDialogvue_type_template_id_bcdd5b8c_hoisted_20)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("fieldset", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_21, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("legend", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_22, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SavedVisibility')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("label", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_23, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withDirectives"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("input", {
      "onUpdate:modelValue": _cache[9] || (_cache[9] = $event => _ctx.shared = $event),
      type: "radio",
      name: "fwde-savedialog-shared",
      value: false
    }, null, 512), [[external_commonjs_vue_commonjs2_vue_root_Vue_["vModelRadio"], _ctx.shared]]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_24, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_VisibilityPrivate')), 1)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("label", {
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwde-savedialog__option", {
        'fwde-savedialog__option--disabled': !_ctx.canShare
      }])
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withDirectives"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("input", {
      "onUpdate:modelValue": _cache[10] || (_cache[10] = $event => _ctx.shared = $event),
      type: "radio",
      name: "fwde-savedialog-shared",
      value: true,
      disabled: !_ctx.canShare
    }, null, 8, SaveDialogvue_type_template_id_bcdd5b8c_hoisted_25), [[external_commonjs_vue_commonjs2_vue_root_Vue_["vModelRadio"], _ctx.shared]]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_26, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_VisibilityShared')), 1)], 2), !_ctx.canShare ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_27, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SavedShareNeedsWrite')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwde-savedialog__more",
      "aria-controls": "fwde-savedialog-more",
      "aria-expanded": _ctx.moreOpen ? 'true' : 'false',
      onClick: _cache[11] || (_cache[11] = $event => _ctx.moreOpen = !_ctx.moreOpen)
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_29, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.moreOpen ? '▾' : '▸'), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SaveMoreOptions')), 1)], 8, SaveDialogvue_type_template_id_bcdd5b8c_hoisted_28), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withDirectives"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_30, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("label", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_31, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SavedDescription')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withDirectives"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("textarea", {
      id: "fwde-savedialog-description",
      "onUpdate:modelValue": _cache[12] || (_cache[12] = $event => _ctx.description = $event),
      class: "browser-default fwde-input fwde-savedialog__description",
      rows: "3",
      maxlength: _ctx.maxDescription,
      "aria-describedby": "fwde-savedialog-description-help"
    }, null, 8, SaveDialogvue_type_template_id_bcdd5b8c_hoisted_32), [[external_commonjs_vue_commonjs2_vue_root_Vue_["vModelText"], _ctx.description]]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_33, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SavedDescriptionHelp', String(_ctx.maxDescription))), 1), _ctx.showSegments ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_34, [_ctx.segmentChoice && _ctx.segmentChoice.canChoose ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 0
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("label", {
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwde-savedialog__option", {
        'fwde-savedialog__option--disabled': _ctx.segmentsOff
      }])
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withDirectives"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("input", {
      id: "fwde-savedialog-segments",
      "onUpdate:modelValue": _cache[13] || (_cache[13] = $event => _ctx.archiveSegments = $event),
      type: "checkbox",
      disabled: _ctx.segmentsOff,
      "aria-describedby": "fwde-savedialog-segments-help"
    }, null, 8, SaveDialogvue_type_template_id_bcdd5b8c_hoisted_35), [[external_commonjs_vue_commonjs2_vue_root_Vue_["vModelCheckbox"], _ctx.archiveSegments]]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_36, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ArchiveSegments')), 1)], 2), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_37, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.segmentsHelp), 1)], 64)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_38, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ArchiveSegmentsChosen')), 1))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 512), [[external_commonjs_vue_commonjs2_vue_root_Vue_["vShow"], _ctx.moreOpen]]), _ctx.error ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_39, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.error), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.canChange ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_40, [!_ctx.confirmDelete ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 0,
      ref: "deleteAsk",
      type: "button",
      class: "fwde-button fwde-savedialog__deleteask",
      disabled: _ctx.busy,
      onClick: _cache[14] || (_cache[14] = $event => _ctx.askDelete(true))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('General_Delete')), 9, SaveDialogvue_type_template_id_bcdd5b8c_hoisted_41)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 1
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SavedDeleteConfirm', _ctx.currentName)), 1), _ctx.current && _ctx.savedKind(_ctx.current) !== 'funnel' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_42, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_DeleteAlsoRemoves')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      ref: "deleteNo",
      type: "button",
      class: "fwde-button fwde-savedialog__deleteno",
      onClick: _cache[15] || (_cache[15] = $event => _ctx.askDelete(false))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('General_Cancel')), 513), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwde-button fwde-savedialog__deleteyes",
      disabled: _ctx.busy,
      onClick: _cache[16] || (_cache[16] = $event => _ctx.$emit('delete'))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('General_Delete')), 9, SaveDialogvue_type_template_id_bcdd5b8c_hoisted_43)], 64))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.canChange && _ctx.historyLostFrom ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", SaveDialogvue_type_template_id_bcdd5b8c_hoisted_44, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ArchiveHistoryLost', _ctx.historyLostFrom)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 32)]),
    _: 1
  }, 8, ["open", "title", "close-label", "onUpdate:open"])]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SaveDialog.vue?vue&type=template&id=bcdd5b8c

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/SaveDialog.vue?vue&type=script&lang=ts






/* harmony default export */ var SaveDialogvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    SidePanel: SidePanel,
    SegmentedSwitch: SegmentedSwitch
  },
  props: {
    current: {
      type: Object,
      default: null
    },
    /** the name a new exploration gets suggested (the result title) */
    suggestedName: {
      type: String,
      required: true
    },
    /** at least write access: may share with the website's users */
    canShare: {
      type: Boolean,
      default: false
    },
    busy: {
      type: Boolean,
      default: false
    },
    error: {
      type: String,
      default: ''
    },
    /** Matomo's sections a saved exploration can show in as a report; none: no choice (funnels) */
    menuSections: {
      type: Array,
      default: () => []
    },
    /** the exploration's metrics with their names: with them it can be saved as a KPI card too */
    metrics: {
      type: Array,
      default: () => []
    },
    /**
     * an archived exploration whose change starts its history again, where raw data is deleted:
     * the first day that can be rebuilt; empty otherwise
     */
    historyLostFrom: {
      type: String,
      default: ''
    },
    /**
     * unique visitors without their daily sum: the panel offers to add it once the exploration
     * gets a menu place (its report leaves unique visitors out of long periods); null: no offer
     */
    dailySum: {
      type: Object,
      default: null
    },
    /** archiving for the website's pre-processed segments: who may choose it, and its work */
    segmentChoice: {
      type: Object,
      default: null
    },
    /** Matomo archives a table with these metrics and filters (archiveShape archivable) */
    archivable: {
      type: Boolean,
      default: true
    },
    /** why there is nothing to save: this Matomo can never answer the setup ('' when it can) */
    blocked: {
      type: String,
      default: ''
    },
    /** it is not archived because only the fast data answers it */
    fastOnly: {
      type: Boolean,
      default: false
    }
  },
  emits: ['save', 'delete', 'open', 'add-daily-sum'],
  data() {
    return {
      open: false,
      name: '',
      shared: false,
      menu: '',
      archiveSegments: false,
      /** archived for segments as opened: the choice can be taken back and restored */
      hadSegments: false,
      description: '',
      maxDescription: MAX_DESCRIPTION,
      /** Description and the segment choice, folded under "More options" */
      moreOpen: false,
      confirmDelete: false,
      /** an exploration or a KPI card */
      saveAs: 'table',
      card: {
        metric: '',
        compare: 'average4',
        line: 7,
        change: 'percent'
      },
      /**
       * the name the panel suggested last; while the name is still it, it follows the kind and
       * the card's metric
       */
      autoName: ''
    };
  },
  computed: {
    /**
     * the choice to archive for the website's pre-processed segments: an admin's choice, which
     * others see when it is set; left out where the website has no such segments, unless the
     * exploration has it (so it can be taken back)
     */
    showSegments() {
      const choice = this.segmentChoice;
      if (!choice || !choice.offered || this.saveAs === 'kpi') {
        return false;
      }
      if (choice.canChoose) {
        return choice.count > 0 || this.hadSegments;
      }
      return this.archiveSegments && this.archivable;
    },
    currentName() {
      return this.current ? this.current.name : '';
    },
    /** "Save changes" keeps the kind: a table never turns into a card or back (then: a new save) */
    canChange() {
      if (!this.current || !this.current.canEdit) {
        return false;
      }
      return !this.metrics.length || savedKind(this.current) === this.saveAs;
    },
    /** nothing to archive it for (a saved choice can still be taken back) */
    segmentsOff() {
      return !this.hadSegments && (!this.archivable || !this.segmentChoice || this.segmentChoice.count === 0);
    },
    segmentsHelp() {
      const {
        count,
        names
      } = this.segmentChoice || {
        count: 0,
        names: []
      };
      if (!this.archivable) {
        return Object(external_CoreHome_["translate"])(this.fastOnly ? 'FeinwerkDataExploration_ArchiveSegmentsFast' : 'FeinwerkDataExploration_ArchiveSegmentsNotArchived');
      }
      if (count === 0) {
        return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ArchiveSegmentsNone');
      }
      const named = names.length ? `${count} (${names.join(', ')}${names.length < count ? ', …' : ''})` : String(count);
      return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ArchiveSegmentsWork', named);
    },
    kindOptions() {
      return [{
        value: 'table',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_SaveAsExploration')
      }, {
        value: 'kpi',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_SaveAsKpiCard')
      }];
    },
    compareHelp() {
      const help = {
        average4: 'FeinwerkDataExploration_KpiCompareAverage4Help',
        weekday: 'FeinwerkDataExploration_KpiCompareWeekdayHelp'
      };
      return [help[this.card.compare], 'FeinwerkDataExploration_KpiCompareRange'].filter(Boolean).map(key => Object(external_CoreHome_["translate"])(key)).join(' ');
    },
    compareOptions() {
      return [{
        value: 'average4',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_KpiCompareAverage4')
      }, {
        value: 'weekday',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_KpiCompareWeekday')
      }, {
        value: 'previous',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_KpiComparePrevious')
      }, {
        value: 'none',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_KpiCompareNone')
      }];
    },
    lineOptions() {
      return [{
        value: '0',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_KpiLineOff')
      }, {
        value: '7',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_KpiLine7')
      }, {
        value: '30',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_KpiLine30')
      }];
    },
    changeOptions() {
      return [{
        value: 'percent',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_KpiChangePercent')
      }, {
        value: 'absolute',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_KpiChangeAbsolute')
      }];
    }
  },
  watch: {
    // a new card is named after its metric, a name the user typed stays
    saveAs() {
      this.suggestName();
    },
    'card.metric': function cardMetric() {
      this.suggestName();
    },
    // a finished save or delete closes the dialog
    busy(isBusy, wasBusy) {
      if (wasBusy && !isBusy && !this.error) {
        this.close();
      }
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    ownerName: ownerName,
    toggle() {
      var _this$segmentChoice;
      if (this.open) {
        this.close();
        return;
      }
      ({
        name: this.name,
        shared: this.shared,
        menu: this.menu,
        description: this.description
      } = dialogDefaults(this.current, this.suggestedName, this.canShare));
      // a colleague's choice: an admin sees it and may keep it for the copy
      this.hadSegments = !!this.current && !!this.current.archiveSegments && (this.current.canEdit || !!((_this$segmentChoice = this.segmentChoice) !== null && _this$segmentChoice !== void 0 && _this$segmentChoice.canChoose));
      this.archiveSegments = this.hadSegments;
      ({
        saveAs: this.saveAs,
        card: this.card
      } = cardDefaults(this.current, this.metrics.map(metric => metric.id)));
      // a saved exploration keeps its name; a new one starts with the suggestion
      this.autoName = this.current ? '' : this.name;
      this.moreOpen = this.description.trim() !== '' || this.archiveSegments;
      this.confirmDelete = false;
      this.open = true;
      this.$emit('open');
      this.$nextTick(() => {
        const input = this.$refs.name;
        if (input) {
          input.focus();
          input.select();
        }
      });
    },
    savedKind: savedKind,
    /**
     * while the name is still the panel's suggestion: the card's metric for a KPI card, else the
     * result title
     */
    suggestName() {
      if (!this.open || this.name !== this.autoName) {
        return;
      }
      const metric = this.metrics.find(m => m.id === this.card.metric);
      this.name = this.saveAs === 'kpi' && metric ? metric.name : this.suggestedName;
      this.autoName = this.name;
    },
    /** closes the panel; focus back on Save (also where a click does not focus a button) */
    close() {
      this.open = false;
      const toggle = this.$refs.toggle;
      if (toggle) {
        toggle.focus();
      }
    },
    /**
     * Delete swaps for its confirmation and back; the focus goes along (it stays in the panel), to
     * the confirmation's Cancel, so Enter never deletes by accident
     */
    askDelete(ask) {
      this.confirmDelete = ask;
      this.$nextTick(() => {
        const target = this.$refs[ask ? 'deleteNo' : 'deleteAsk'];
        if (target) {
          target.focus();
        }
      });
    },
    /**
     * the daily sum is added; its offer then goes, so the focus moves to the name first (it would
     * fall out of the panel)
     */
    addDailySum() {
      this.$emit('add-daily-sum');
      const input = this.$refs.name;
      if (input) {
        input.focus();
      }
    },
    /** the panel asks to close: Escape, the dimmed page or its close button */
    onPanel(isOpen) {
      if (!isOpen) {
        this.close();
      }
    },
    save(asNew) {
      var _this$segmentChoice2;
      if (this.name.trim() === '') {
        return;
      }
      const event = {
        name: this.name.trim(),
        shared: this.shared,
        asNew,
        menu: this.menuSections.length && this.saveAs !== 'kpi' ? this.menu : '',
        description: this.description.trim()
      };
      if (this.saveAs === 'kpi') {
        event.card = Object.assign({}, this.card);
      } else if (this.archiveSegments && (!asNew || (_this$segmentChoice2 = this.segmentChoice) !== null && _this$segmentChoice2 !== void 0 && _this$segmentChoice2.offered && this.segmentChoice.canChoose)) {
        // an admin's choice: others keep it on their own exploration, their copy starts without,
        // and so does one made where the panel does not show it
        event.archiveSegments = true;
      }
      this.$emit('save', event);
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SaveDialog.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SaveDialog.vue



SaveDialogvue_type_script_lang_ts.render = SaveDialogvue_type_template_id_bcdd5b8c_render

/* harmony default export */ var SaveDialog = (SaveDialogvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/FailedColumns.vue?vue&type=template&id=1057bb64

const FailedColumnsvue_type_template_id_1057bb64_hoisted_1 = {
  class: "fwde-failed"
};
const FailedColumnsvue_type_template_id_1057bb64_hoisted_2 = ["id"];
const FailedColumnsvue_type_template_id_1057bb64_hoisted_3 = {
  class: "fwde-failed__list"
};
const FailedColumnsvue_type_template_id_1057bb64_hoisted_4 = ["id"];
const FailedColumnsvue_type_template_id_1057bb64_hoisted_5 = ["data-column", "aria-disabled", "aria-describedby", "onClick"];
const FailedColumnsvue_type_template_id_1057bb64_hoisted_6 = {
  key: 1,
  class: "fwde-failed__state"
};
const FailedColumnsvue_type_template_id_1057bb64_hoisted_7 = ["aria-disabled", "aria-describedby"];
const FailedColumnsvue_type_template_id_1057bb64_hoisted_8 = {
  class: "fwde-visually-hidden",
  role: "status"
};
function FailedColumnsvue_type_template_id_1057bb64_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_Alert = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("Alert");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    severity: "warning"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", FailedColumnsvue_type_template_id_1057bb64_hoisted_1, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.groups, group => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
        key: group.message,
        class: "fwde-failed__group"
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", {
        id: _ctx.messageId(group),
        class: "fwde-failed__message"
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(group.columns.length > 1 ? 'FeinwerkDataExploration_ColumnsNotCalculated' : 'FeinwerkDataExploration_ColumnNotCalculated', group.message)), 9, FailedColumnsvue_type_template_id_1057bb64_hoisted_2), _ctx.offersShorter(group) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
        key: 0,
        type: "button",
        class: "fwde-alert-link fwde-shorter",
        onClick: _cache[0] || (_cache[0] = $event => _ctx.$emit('shorter'))
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.shorter), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("ul", FailedColumnsvue_type_template_id_1057bb64_hoisted_3, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(group.columns, column => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
          key: column.n
        }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
          id: `fwde-column-name-${column.n}`
        }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(column.name), 9, FailedColumnsvue_type_template_id_1057bb64_hoisted_4), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ')), column.retry ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
          key: 0,
          type: "button",
          class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwde-alert-link fwde-retry-column", {
            'fwde-visually-hidden': _ctx.isAsked(column)
          }]),
          "data-column": column.n,
          "aria-disabled": _ctx.isAsked(column) || undefined,
          "aria-describedby": `fwde-column-name-${column.n} ${_ctx.messageId(group)}`,
          onClick: $event => _ctx.$emit('retry', column.n)
        }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_TryAgain')), 11, FailedColumnsvue_type_template_id_1057bb64_hoisted_5)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.isAsked(column) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", FailedColumnsvue_type_template_id_1057bb64_hoisted_6, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.stateText(column.n === _ctx.calculating)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
      }), 128))])]);
    }), 128)), _ctx.again.length > 1 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 0,
      type: "button",
      class: "fwde-alert-link fwde-retry-all",
      "aria-disabled": _ctx.again.every(_ctx.isAsked) || undefined,
      "aria-describedby": _ctx.groups.length === 1 ? _ctx.messageId(_ctx.groups[0]) : undefined,
      onClick: _cache[1] || (_cache[1] = (...args) => _ctx.retryAll && _ctx.retryAll(...args))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_TryAllAgain')), 9, FailedColumnsvue_type_template_id_1057bb64_hoisted_7)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", FailedColumnsvue_type_template_id_1057bb64_hoisted_8, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.asked.length ? _ctx.stateText(_ctx.calculating !== null) : ''), 1)])]),
    _: 1
  });
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FailedColumns.vue?vue&type=template&id=1057bb64

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/FailedColumns.vue?vue&type=script&lang=ts


/* harmony default export */ var FailedColumnsvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    Alert: external_CoreHome_["Alert"]
  },
  props: {
    columns: {
      type: Array,
      required: true
    },
    /** the button that loads a shorter period, '' where that is not offered */
    shorter: {
      type: String,
      default: ''
    },
    /** the column that needed too long, whose message has that button */
    slow: {
      type: Number,
      default: null
    },
    /** the columns asked for again: one is being calculated, the others wait */
    asked: {
      type: Array,
      default: () => []
    },
    /** null while all of them wait for the table */
    calculating: {
      type: Number,
      default: null
    }
  },
  emits: ['retry', 'shorter'],
  computed: {
    /** the columns by their message, in the order of the table */
    groups() {
      const messages = Array.from(new Set(this.columns.map(column => column.message)));
      return messages.map(message => ({
        message,
        columns: this.columns.filter(column => column.message === message)
      }));
    },
    again() {
      return this.columns.filter(column => column.retry);
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    messageId(group) {
      return `fwde-columns-message-${group.columns[0].n}`;
    },
    offersShorter(group) {
      return !!this.shorter && group.columns.some(column => column.n === this.slow);
    },
    stateText(calculating) {
      return Object(external_CoreHome_["translate"])(calculating ? 'FeinwerkDataExploration_ColumnCalculating' : 'FeinwerkDataExploration_ColumnWaiting');
    },
    isAsked(column) {
      return this.asked.includes(column.n);
    },
    /** the page asks for them one after another */
    retryAll() {
      this.again.forEach(column => this.$emit('retry', column.n));
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FailedColumns.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FailedColumns.vue



FailedColumnsvue_type_script_lang_ts.render = FailedColumnsvue_type_template_id_1057bb64_render

/* harmony default export */ var FailedColumns = (FailedColumnsvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/FeedbackBar.vue?vue&type=template&id=8af91586

const FeedbackBarvue_type_template_id_8af91586_hoisted_1 = {
  key: 0,
  class: "fwde-feedback"
};
const FeedbackBarvue_type_template_id_8af91586_hoisted_2 = ["title"];
const FeedbackBarvue_type_template_id_8af91586_hoisted_3 = ["title", "aria-label", "onClick"];
const FeedbackBarvue_type_template_id_8af91586_hoisted_4 = ["d"];
const FeedbackBarvue_type_template_id_8af91586_hoisted_5 = ["title"];
const FeedbackBarvue_type_template_id_8af91586_hoisted_6 = ["href"];
const FeedbackBarvue_type_template_id_8af91586_hoisted_7 = ["href", "title"];
const FeedbackBarvue_type_template_id_8af91586_hoisted_8 = {
  viewBox: "0 0 24 24",
  width: "14",
  height: "14",
  "aria-hidden": "true",
  class: "fwde-feedback__help"
};
const FeedbackBarvue_type_template_id_8af91586_hoisted_9 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("circle", {
  cx: "12",
  cy: "12",
  r: "9"
}, null, -1);
const FeedbackBarvue_type_template_id_8af91586_hoisted_10 = ["d"];
function FeedbackBarvue_type_template_id_8af91586_render(_ctx, _cache, $props, $setup, $data, $options) {
  return _ctx.feedback.enabled || _ctx.feedback.supportUrl ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", FeedbackBarvue_type_template_id_8af91586_hoisted_1, [_ctx.feedback.enabled && !_ctx.vote ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
    class: "fwde-feedback__question",
    title: _ctx.question
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.question), 9, FeedbackBarvue_type_template_id_8af91586_hoisted_2), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.choices, choice => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: choice,
      type: "button",
      class: "fwde-feedback__thumb",
      title: _ctx.label(choice),
      "aria-label": _ctx.label(choice),
      onClick: $event => _ctx.send(choice, $event)
    }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("svg", {
      viewBox: "0 0 24 24",
      width: "14",
      height: "14",
      "aria-hidden": "true",
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(`fwde-feedback__icon--${choice}`)
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("path", {
      d: _ctx.thumbPath
    }, null, 8, FeedbackBarvue_type_template_id_8af91586_hoisted_4)], 2))], 8, FeedbackBarvue_type_template_id_8af91586_hoisted_3);
  }), 128))], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.feedback.enabled ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
    key: 1,
    ref: "thanks",
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwde-feedback__thanks", {
      'fwde-feedback__thanks--ask': _ctx.asks
    }]),
    role: "status",
    title: _ctx.thanksCut ? _ctx.thanks : undefined
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.thanks), 1), _ctx.asks ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ')), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
    ref: "write",
    class: "fwde-feedback__write",
    href: _ctx.feedback.supportUrl,
    target: "_blank",
    rel: "noopener noreferrer",
    onClick: _cache[0] || (_cache[0] = (...args) => _ctx.keepDoubleClick && _ctx.keepDoubleClick(...args))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.tr('FeedbackThanksDownLink')), 9, FeedbackBarvue_type_template_id_8af91586_hoisted_6)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 10, FeedbackBarvue_type_template_id_8af91586_hoisted_5)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.feedback.supportUrl && !_ctx.asks ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
    key: 2,
    ref: "support",
    class: "fwde-feedback__support",
    href: _ctx.feedback.supportUrl,
    target: "_blank",
    rel: "noopener noreferrer",
    title: _ctx.tr('SupportTitle'),
    onClick: _cache[1] || (_cache[1] = (...args) => _ctx.keepDoubleClick && _ctx.keepDoubleClick(...args))
  }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("svg", FeedbackBarvue_type_template_id_8af91586_hoisted_8, [FeedbackBarvue_type_template_id_8af91586_hoisted_9, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("path", {
    d: _ctx.helpPath
  }, null, 8, FeedbackBarvue_type_template_id_8af91586_hoisted_10)])), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.tr('Support')), 1)], 8, FeedbackBarvue_type_template_id_8af91586_hoisted_7)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FeedbackBar.vue?vue&type=template&id=8af91586

// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/feedback.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
const FEEDBACK_PLUGIN = 'FeinwerkDataExploration';
function storageKey(topic) {
  return `${FEEDBACK_PLUGIN}.feedback.${topic}`;
}
/** This browser's vote on the question for this plugin version (a convenience only), or ''. */
function storedVote(topic, version, storage) {
  try {
    const stored = JSON.parse(storage.getItem(storageKey(topic)) || '{}');
    return stored && stored.version === version && (stored.vote === 'up' || stored.vote === 'down') ? stored.vote : '';
  } catch (e) {
    return '';
  }
}
function rememberVote(topic, version, vote, storage) {
  try {
    storage.setItem(storageKey(topic), JSON.stringify({
      version,
      vote
    }));
  } catch (e) {
    // private mode or blocked storage: the thanks is shown anyway
  }
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/FeedbackBar.vue?vue&type=script&lang=ts




/** a thumb outline (24 x 24); the down thumb is the same, rotated */
const THUMB_PATH = 'M3 10h4v10H3zM7 10l4-7c1.3 0 2.2 1.1 2 2.4L12.4 9H19a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 ' + '17.8 20H7';
/** a second click so soon after a vote belongs to the first one (milliseconds) */
const DOUBLE_CLICK = 600;
/** question mark inside the help circle (24 x 24) */
const HELP_PATH = 'M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01';
function FeedbackBarvue_type_script_lang_ts_browserStorage() {
  try {
    return window.localStorage;
  } catch (e) {
    return null;
  }
}
/* harmony default export */ var FeedbackBarvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    idSite: {
      type: Number,
      required: true
    },
    /** the store "topic": one of the plugin's PluginFeedback::TOPICS */
    topic: {
      type: String,
      required: true
    },
    /** the question, already translated */
    question: {
      type: String,
      required: true
    },
    feedback: {
      type: Object,
      default: () => ({
        enabled: false,
        supportUrl: '',
        version: ''
      })
    }
  },
  data() {
    const storage = FeedbackBarvue_type_script_lang_ts_browserStorage();
    return {
      vote: storage ? storedVote(this.topic, this.feedback.version, storage) : '',
      /** the row has no room for the whole thanks: only then a tooltip repeats it */
      thanksCut: false,
      /** when the thumb was clicked here, in milliseconds */
      votedAt: 0
    };
  },
  computed: {
    choices() {
      return ['up', 'down'];
    },
    thumbPath() {
      return THUMB_PATH;
    },
    helpPath() {
      return HELP_PATH;
    },
    /** a thumbs down is asked what is missing, only where there is a support link to answer with */
    asks() {
      return this.feedback.enabled && this.vote === 'down' && !!this.feedback.supportUrl;
    },
    /** after a vote the thanks takes the place of question and thumbs (one line); empty before */
    thanks() {
      if (!this.vote) {
        return '';
      }
      return this.tr(this.asks ? 'FeedbackThanksDown' : 'FeedbackThanks');
    }
  },
  mounted() {
    this.measureThanks();
  },
  methods: {
    tr(key) {
      return Object(external_CoreHome_["translate"])(`${FEEDBACK_PLUGIN}_${key}`);
    },
    label(choice) {
      return choice === 'up' ? this.tr('FeedbackYes') : this.tr('FeedbackNo');
    },
    /** the thanks that ends with the support link wraps, so it is never cut */
    measureThanks() {
      const thanks = this.$refs.thanks;
      this.thanksCut = !!thanks && !!this.vote && !this.asks && thanks.scrollWidth > thanks.clientWidth + 1;
    },
    /** the support link comes where the thumb was: a double click on the thumb must not open it */
    keepDoubleClick(click) {
      if (Date.now() - this.votedAt < DOUBLE_CLICK) {
        click.preventDefault();
      }
    },
    send(vote, click) {
      closeTooltip(click.currentTarget);
      this.vote = vote;
      this.votedAt = Date.now();
      this.$nextTick(this.measureThanks);
      // the thumb goes: whoever voted by keyboard (counts no mouse clicks) or screen reader (names
      // no pointer) goes on at the link to the support, not at the top of the page
      const byKeyboard = click.detail === 0 || click.pointerType === '';
      if (byKeyboard) {
        this.$nextTick(() => {
          const support = this.$refs.write || this.$refs.support;
          if (support) {
            support.focus({
              preventScroll: true
            });
          }
        });
      }
      const storage = FeedbackBarvue_type_script_lang_ts_browserStorage();
      if (storage) {
        rememberVote(this.topic, this.feedback.version, vote, storage);
      }
      // Best effort: the vote is a hint for Feinwerk, a failed request needs no error message.
      external_CoreHome_["AjaxHelper"].post({
        method: `${FEEDBACK_PLUGIN}.sendFeedback`,
        idSite: this.idSite
      }, {
        topic: this.topic,
        vote
      }, {
        createErrorNotification: false
      }).catch(() => undefined);
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FeedbackBar.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FeedbackBar.vue



FeedbackBarvue_type_script_lang_ts.render = FeedbackBarvue_type_template_id_8af91586_render

/* harmony default export */ var FeedbackBar = (FeedbackBarvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/PromoLine.vue?vue&type=template&id=41cd4742

const PromoLinevue_type_template_id_41cd4742_hoisted_1 = ["data-fwpromo-id", "data-fwpromo-days", "data-fwpromo-demo"];
const PromoLinevue_type_template_id_41cd4742_hoisted_2 = ["title"];
const PromoLinevue_type_template_id_41cd4742_hoisted_3 = {
  key: 0,
  class: "fwpromo-line__trial-price"
};
const PromoLinevue_type_template_id_41cd4742_hoisted_4 = ["href", "target", "rel", "title"];
const PromoLinevue_type_template_id_41cd4742_hoisted_5 = {
  class: "fwpromo-line__link-full"
};
const PromoLinevue_type_template_id_41cd4742_hoisted_6 = {
  class: "fwpromo-line__link-short"
};
const PromoLinevue_type_template_id_41cd4742_hoisted_7 = ["title", "aria-label"];
const PromoLinevue_type_template_id_41cd4742_hoisted_8 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  "aria-hidden": "true"
}, "×", -1);
const PromoLinevue_type_template_id_41cd4742_hoisted_9 = [PromoLinevue_type_template_id_41cd4742_hoisted_8];
function PromoLinevue_type_template_id_41cd4742_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_FeinwerkLogo = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("FeinwerkLogo");
  return _ctx.promo ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    key: 0,
    class: "fwpromo-line",
    "data-fwpromo-id": _ctx.promo.id,
    "data-fwpromo-placement": "line",
    "data-fwpromo-days": _ctx.promo.dismissDays,
    "data-fwpromo-demo": _ctx.promo.demo ? '1' : undefined
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_FeinwerkLogo), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
    class: "fwpromo-line__text",
    title: _ctx.sentence
  }, [_ctx.textFirst ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(`${_ctx.promo.text} `), 1)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.trial ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 1
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("b", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.trial), 1), _ctx.promo.price ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("small", PromoLinevue_type_template_id_41cd4742_hoisted_3, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.trialPrice), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(".")], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), !_ctx.textFirst ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 2
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.trial ? ` ${_ctx.promo.text}` : _ctx.promo.text), 1)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 8, PromoLinevue_type_template_id_41cd4742_hoisted_2), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
    class: "fwpromo-line__link",
    href: _ctx.promo.url,
    target: _ctx.promo.external === false ? undefined : '_blank',
    rel: _ctx.promo.external === false ? undefined : 'noopener',
    title: _ctx.linkTitle || undefined
  }, [_ctx.promo.linkShort ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", PromoLinevue_type_template_id_41cd4742_hoisted_5, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.promo.link), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", PromoLinevue_type_template_id_41cd4742_hoisted_6, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.promo.linkShort), 1)], 64)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 1
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.promo.link), 1)], 64))], 8, PromoLinevue_type_template_id_41cd4742_hoisted_4), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwpromo-line__dismiss fwpromo-dismiss",
    title: _ctx.dismissLabel,
    "aria-label": _ctx.dismissLabel
  }, PromoLinevue_type_template_id_41cd4742_hoisted_9, 8, PromoLinevue_type_template_id_41cd4742_hoisted_7)], 8, PromoLinevue_type_template_id_41cd4742_hoisted_1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/PromoLine.vue?vue&type=template&id=41cd4742

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/FeinwerkLogo.vue?vue&type=template&id=fe59fa80

const FeinwerkLogovue_type_template_id_fe59fa80_hoisted_1 = {
  class: "fwlogo",
  "aria-hidden": "true"
};
const FeinwerkLogovue_type_template_id_fe59fa80_hoisted_2 = {
  class: "fwlogo__mark",
  viewBox: "0 0 48 48",
  width: "18",
  height: "18",
  focusable: "false"
};
const FeinwerkLogovue_type_template_id_fe59fa80_hoisted_3 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("circle", {
  class: "fwlogo__core",
  cx: "24",
  cy: "24",
  r: "5.4"
}, null, -1);
const FeinwerkLogovue_type_template_id_fe59fa80_hoisted_4 = ["opacity"];
const FeinwerkLogovue_type_template_id_fe59fa80_hoisted_5 = ["cx", "cy", "r"];
const FeinwerkLogovue_type_template_id_fe59fa80_hoisted_6 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "fwlogo__word"
}, [/*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])("feinwerk"), /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "fwlogo__sub"
}, " plugins")], -1);
function FeinwerkLogovue_type_template_id_fe59fa80_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", FeinwerkLogovue_type_template_id_fe59fa80_hoisted_1, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("svg", FeinwerkLogovue_type_template_id_fe59fa80_hoisted_2, [FeinwerkLogovue_type_template_id_fe59fa80_hoisted_3, (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.LOGO_RINGS, ring => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("g", {
      key: ring.opacity,
      class: "fwlogo__dots",
      opacity: ring.opacity
    }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(ring.dots, ([cx, cy], n) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("circle", {
        key: n,
        cx: cx,
        cy: cy,
        r: ring.r
      }, null, 8, FeinwerkLogovue_type_template_id_fe59fa80_hoisted_5);
    }), 128))], 8, FeinwerkLogovue_type_template_id_fe59fa80_hoisted_4);
  }), 128))])), FeinwerkLogovue_type_template_id_fe59fa80_hoisted_6]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FeinwerkLogo.vue?vue&type=template&id=fe59fa80

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/FeinwerkLogo.vue?vue&type=script&lang=ts

/** the dots of the store's round mark, as in the kit's logo markup */
const LOGO_RINGS = [{
  opacity: '0.9',
  r: '2.9',
  dots: [[16, 24], [32, 24], [24, 16], [24, 32]]
}, {
  opacity: '0.55',
  r: '2.5',
  dots: [[16, 16], [32, 16], [16, 32], [32, 32]]
}, {
  opacity: '0.35',
  r: '2.1',
  dots: [[8, 24], [40, 24], [24, 8], [24, 40]]
}];
/* harmony default export */ var FeinwerkLogovue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  data() {
    return {
      LOGO_RINGS
    };
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FeinwerkLogo.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FeinwerkLogo.vue



FeinwerkLogovue_type_script_lang_ts.render = FeinwerkLogovue_type_template_id_fe59fa80_render

/* harmony default export */ var FeinwerkLogo = (FeinwerkLogovue_type_script_lang_ts);
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/trial.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/**
 * The free trial in a note on a paid plugin, '' without one. Only a super user can start it, in
 * Matomo: a note that leads to the store page instead (an admin) says that the super user can.
 */
function trialText(days, external, translate) {
  if (!days) {
    return '';
  }
  return external ? translate('FeinwerkDataExploration_PremiumTrialAdmin', days) : translate('FeinwerkDataExploration_PremiumTrial', days);
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/PromoLine.vue?vue&type=script&lang=ts




/* harmony default export */ var PromoLinevue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    FeinwerkLogo: FeinwerkLogo
  },
  props: {
    promo: {
      type: Object,
      default: null
    },
    dismissLabel: {
      type: String,
      required: true
    }
  },
  computed: {
    /** a store link: an admin, who cannot start the trial */
    forAdmin() {
      return !!this.promo && this.promo.external !== false;
    },
    /** the free trial, without its full stop: the line sets one */
    trial() {
      return this.promo ? trialText(this.promo.trialDays, this.forAdmin, external_CoreHome_["translate"]).replace(/\.$/, '') : '';
    },
    /** the admin's trial speaks of "it", so the sentence that says what that is comes first */
    textFirst() {
      return !!this.trial && this.forAdmin;
    },
    trialPrice() {
      return this.promo && this.promo.price ? ` (${this.promo.price})` : '';
    },
    /** the whole sentence for the title, where the line has no room for it */
    sentence() {
      const text = this.promo ? this.promo.text : '';
      const trial = this.trial ? `${this.trial}${this.trialPrice}.` : '';
      return (this.textFirst ? [text, trial] : [trial, text]).filter(Boolean).join(' ');
    },
    /** the admin note; with a short form the full link text first, as the kit's tip line does */
    linkTitle() {
      if (!this.promo) {
        return '';
      }
      const note = this.promo.note || '';
      if (!this.promo.linkShort) {
        return note;
      }
      return note ? `${this.promo.link}. ${note}` : this.promo.link;
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/PromoLine.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/PromoLine.vue



PromoLinevue_type_script_lang_ts.render = PromoLinevue_type_template_id_41cd4742_render

/* harmony default export */ var PromoLine = (PromoLinevue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/PremiumBanner.vue?vue&type=template&id=7935ff62

const PremiumBannervue_type_template_id_7935ff62_hoisted_1 = {
  key: 0,
  class: "fwde-premium-slot"
};
const PremiumBannervue_type_template_id_7935ff62_hoisted_2 = ["data-fwpromo-id", "data-fwpromo-days", "data-fwpromo-demo", "aria-label"];
const PremiumBannervue_type_template_id_7935ff62_hoisted_3 = {
  class: "fwde-premium__head"
};
const PremiumBannervue_type_template_id_7935ff62_hoisted_4 = {
  key: 0,
  class: "fwde-premium__art"
};
const PremiumBannervue_type_template_id_7935ff62_hoisted_5 = ["src"];
const PremiumBannervue_type_template_id_7935ff62_hoisted_6 = {
  class: "fwde-premium__intro"
};
const PremiumBannervue_type_template_id_7935ff62_hoisted_7 = {
  class: "fwde-premium__label"
};
const PremiumBannervue_type_template_id_7935ff62_hoisted_8 = {
  class: "fwde-premium__name"
};
const PremiumBannervue_type_template_id_7935ff62_hoisted_9 = ["title", "data-fwpromo-short"];
const PremiumBannervue_type_template_id_7935ff62_hoisted_10 = {
  key: 1,
  class: "fwde-premium__note"
};
const PremiumBannervue_type_template_id_7935ff62_hoisted_11 = {
  key: 0,
  class: "fwde-premium__trial"
};
const PremiumBannervue_type_template_id_7935ff62_hoisted_12 = {
  key: 0,
  class: "fwde-premium__price"
};
const PremiumBannervue_type_template_id_7935ff62_hoisted_13 = ["href", "target", "rel"];
const PremiumBannervue_type_template_id_7935ff62_hoisted_14 = {
  key: 1,
  class: "fwde-premium__price"
};
const PremiumBannervue_type_template_id_7935ff62_hoisted_15 = ["title", "aria-label"];
const PremiumBannervue_type_template_id_7935ff62_hoisted_16 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  "aria-hidden": "true"
}, "×", -1);
const PremiumBannervue_type_template_id_7935ff62_hoisted_17 = [PremiumBannervue_type_template_id_7935ff62_hoisted_16];
function PremiumBannervue_type_template_id_7935ff62_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_FeinwerkLogo = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("FeinwerkLogo");
  return _ctx.premium && _ctx.premium.plugins.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", PremiumBannervue_type_template_id_7935ff62_hoisted_1, [_cache[0] || (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["setBlockTracking"])(-1), _cache[0] = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", Object(external_commonjs_vue_commonjs2_vue_root_Vue_["mergeProps"])({
    class: "fwde-premium"
  }, _ctx.placeAttributes), [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.premium.plugins, plugin => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("section", {
      key: plugin.id,
      class: "fwde-premium__item",
      "data-fwpromo-id": plugin.id,
      "data-fwpromo-days": _ctx.premium.days,
      "data-fwpromo-demo": _ctx.premium.demo ? '1' : undefined,
      "aria-label": _ctx.label
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", PremiumBannervue_type_template_id_7935ff62_hoisted_3, [plugin.image ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", PremiumBannervue_type_template_id_7935ff62_hoisted_4, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("img", {
      src: plugin.image,
      alt: "",
      loading: "lazy"
    }, null, 8, PremiumBannervue_type_template_id_7935ff62_hoisted_5)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", PremiumBannervue_type_template_id_7935ff62_hoisted_6, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", PremiumBannervue_type_template_id_7935ff62_hoisted_7, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.label), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", PremiumBannervue_type_template_id_7935ff62_hoisted_8, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(plugin.name), 1)])]), plugin.description ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
      key: 0,
      class: "fwde-premium__text",
      title: plugin.description,
      "data-fwpromo-short": plugin.cardText || undefined
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(plugin.description), 9, PremiumBannervue_type_template_id_7935ff62_hoisted_9)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), plugin.external === '1' && _ctx.premium.note && !plugin.trialDays ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", PremiumBannervue_type_template_id_7935ff62_hoisted_10, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.premium.note), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", {
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwde-premium__actions", {
        'fwde-premium__actions--trial': !!plugin.trialDays
      }])
    }, [plugin.trialDays ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", PremiumBannervue_type_template_id_7935ff62_hoisted_11, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.trial(plugin)) + " ", 1), plugin.price ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", PremiumBannervue_type_template_id_7935ff62_hoisted_12, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(plugin.price), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
      class: "fwde-premium__cta",
      href: plugin.url,
      target: plugin.external === '1' ? '_blank' : undefined,
      rel: plugin.external === '1' ? 'noopener' : undefined
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.moreLabel) + " →", 9, PremiumBannervue_type_template_id_7935ff62_hoisted_13), plugin.price && !plugin.trialDays ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", PremiumBannervue_type_template_id_7935ff62_hoisted_14, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(plugin.price), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_FeinwerkLogo)], 2), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwde-premium__close",
      "data-fwpromo-close": "",
      title: _ctx.dismissLabel,
      "aria-label": _ctx.dismissLabel
    }, PremiumBannervue_type_template_id_7935ff62_hoisted_17, 8, PremiumBannervue_type_template_id_7935ff62_hoisted_15)], 8, PremiumBannervue_type_template_id_7935ff62_hoisted_2);
  }), 128))], 16), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["setBlockTracking"])(1), _cache[0])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/PremiumBanner.vue?vue&type=template&id=7935ff62

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/PremiumBanner.vue?vue&type=script&lang=ts




/* harmony default export */ var PremiumBannervue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    FeinwerkLogo: FeinwerkLogo
  },
  props: {
    premium: {
      type: Object,
      default: null
    },
    label: {
      type: String,
      required: true
    },
    moreLabel: {
      type: String,
      required: true
    },
    dismissLabel: {
      type: String,
      required: true
    }
  },
  computed: {
    /**
     * a pausable place, or in demo mode (pauseDays 0) the plain rotation group, as in the kit's
     * premium banner
     */
    placeAttributes() {
      const pauseDays = this.premium ? this.premium.pauseDays : 0;
      return pauseDays > 0 ? {
        'data-fwpromo-pausable': 'banner',
        'data-fwpromo-pause': 'fwde-banner',
        'data-fwpromo-pause-days': String(pauseDays)
      } : {
        'data-fwpromo-rotation': 'banner'
      };
    }
  },
  methods: {
    trial(plugin) {
      return trialText(plugin.trialDays, plugin.external === '1', external_CoreHome_["translate"]);
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/PremiumBanner.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/PremiumBanner.vue



PremiumBannervue_type_script_lang_ts.render = PremiumBannervue_type_template_id_7935ff62_render

/* harmony default export */ var PremiumBanner = (PremiumBannervue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/ResultChart.vue?vue&type=template&id=44a94558

const ResultChartvue_type_template_id_44a94558_hoisted_1 = {
  ref: "root",
  class: "fwde-chart"
};
const ResultChartvue_type_template_id_44a94558_hoisted_2 = {
  class: "fwde-chart__header"
};
const ResultChartvue_type_template_id_44a94558_hoisted_3 = {
  class: "fwde-chart__metric"
};
const ResultChartvue_type_template_id_44a94558_hoisted_4 = {
  class: "fwde-field__label"
};
const ResultChartvue_type_template_id_44a94558_hoisted_5 = ["value"];
const ResultChartvue_type_template_id_44a94558_hoisted_6 = ["value"];
const ResultChartvue_type_template_id_44a94558_hoisted_7 = {
  key: 1,
  class: "fwde-chart__note"
};
const ResultChartvue_type_template_id_44a94558_hoisted_8 = {
  key: 0,
  class: "fwde-chart__loading"
};
const ResultChartvue_type_template_id_44a94558_hoisted_9 = {
  key: 1,
  class: "fwde-chart__none"
};
const ResultChartvue_type_template_id_44a94558_hoisted_10 = {
  key: 2,
  class: "fwde-chart__donut"
};
const ResultChartvue_type_template_id_44a94558_hoisted_11 = ["aria-label"];
const ResultChartvue_type_template_id_44a94558_hoisted_12 = ["d"];
const ResultChartvue_type_template_id_44a94558_hoisted_13 = {
  class: "fwde-chart__donut-total",
  x: "100",
  y: "93",
  "text-anchor": "middle",
  "dominant-baseline": "central"
};
const ResultChartvue_type_template_id_44a94558_hoisted_14 = {
  class: "fwde-chart__donut-metric",
  x: "100",
  y: "118",
  "text-anchor": "middle",
  "dominant-baseline": "central"
};
const ResultChartvue_type_template_id_44a94558_hoisted_15 = {
  class: "fwde-chart__donut-legend"
};
const ResultChartvue_type_template_id_44a94558_hoisted_16 = ["title"];
const ResultChartvue_type_template_id_44a94558_hoisted_17 = {
  class: "fwde-chart__donut-value"
};
const ResultChartvue_type_template_id_44a94558_hoisted_18 = {
  class: "fwde-chart__donut-share"
};
const ResultChartvue_type_template_id_44a94558_hoisted_19 = {
  key: 3,
  class: "fwde-chart__plot"
};
const ResultChartvue_type_template_id_44a94558_hoisted_20 = {
  key: 0,
  class: "fwde-chart__host"
};
const ResultChartvue_type_template_id_44a94558_hoisted_21 = ["width", "height", "viewBox", "aria-label", "tabindex"];
const ResultChartvue_type_template_id_44a94558_hoisted_22 = {
  key: 0
};
const ResultChartvue_type_template_id_44a94558_hoisted_23 = ["x1", "x2", "y1", "y2"];
const ResultChartvue_type_template_id_44a94558_hoisted_24 = ["x", "y"];
const ResultChartvue_type_template_id_44a94558_hoisted_25 = ["x", "y", "text-anchor"];
const ResultChartvue_type_template_id_44a94558_hoisted_26 = ["x", "y"];
const ResultChartvue_type_template_id_44a94558_hoisted_27 = ["data-name", "x", "y", "width", "height"];
const ResultChartvue_type_template_id_44a94558_hoisted_28 = ["x", "y"];
const ResultChartvue_type_template_id_44a94558_hoisted_29 = ["x", "y", "text-anchor"];
const ResultChartvue_type_template_id_44a94558_hoisted_30 = ["x", "y"];
const ResultChartvue_type_template_id_44a94558_hoisted_31 = ["x", "y", "width", "height"];
const ResultChartvue_type_template_id_44a94558_hoisted_32 = ["x", "y"];
const ResultChartvue_type_template_id_44a94558_hoisted_33 = {
  key: 1
};
const ResultChartvue_type_template_id_44a94558_hoisted_34 = ["x1", "x2", "y1", "y2"];
const ResultChartvue_type_template_id_44a94558_hoisted_35 = ["x", "y"];
const ResultChartvue_type_template_id_44a94558_hoisted_36 = ["x", "y", "text-anchor"];
const ResultChartvue_type_template_id_44a94558_hoisted_37 = ["x1", "x2", "y1", "y2"];
const ResultChartvue_type_template_id_44a94558_hoisted_38 = {
  key: 0,
  class: "fwde-chart__change"
};
const ResultChartvue_type_template_id_44a94558_hoisted_39 = ["x1", "x2", "y1", "y2"];
const ResultChartvue_type_template_id_44a94558_hoisted_40 = ["x", "y", "text-anchor"];
const ResultChartvue_type_template_id_44a94558_hoisted_41 = ["data-name"];
const ResultChartvue_type_template_id_44a94558_hoisted_42 = ["d"];
const ResultChartvue_type_template_id_44a94558_hoisted_43 = ["d"];
const ResultChartvue_type_template_id_44a94558_hoisted_44 = ["cx", "cy"];
const ResultChartvue_type_template_id_44a94558_hoisted_45 = ["x", "y", "width", "height", "onMouseenter", "onFocus"];
const ResultChartvue_type_template_id_44a94558_hoisted_46 = {
  class: "ui-tooltip-content"
};
const ResultChartvue_type_template_id_44a94558_hoisted_47 = {
  class: "evolution-tooltip-header"
};
const ResultChartvue_type_template_id_44a94558_hoisted_48 = ["data-name"];
const _hoisted_49 = {
  key: 4,
  class: "fwde-chart__axis-title"
};
const _hoisted_50 = {
  key: 5,
  class: "fwde-chart__legend"
};
const _hoisted_51 = ["data-name"];
function ResultChartvue_type_template_id_44a94558_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_SegmentedSwitch = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SegmentedSwitch");
  const _component_ActivityIndicator = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("ActivityIndicator");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", ResultChartvue_type_template_id_44a94558_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", ResultChartvue_type_template_id_44a94558_hoisted_2, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("label", ResultChartvue_type_template_id_44a94558_hoisted_3, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", ResultChartvue_type_template_id_44a94558_hoisted_4, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ChartMetric')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("select", {
    class: "browser-default fwde-select",
    value: _ctx.metric,
    onChange: _cache[0] || (_cache[0] = (...args) => _ctx.onMetric && _ctx.onMetric(...args))
  }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.metricOptions, option => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("option", {
      key: option.id,
      value: option.id
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(option.name), 9, ResultChartvue_type_template_id_44a94558_hoisted_6);
  }), 128))], 40, ResultChartvue_type_template_id_44a94558_hoisted_5)]), _ctx.showTypeSwitch ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_SegmentedSwitch, {
    key: 0,
    class: "fwde-chart__type",
    options: _ctx.typeSwitch,
    "model-value": _ctx.chartType,
    label: _ctx.translate('FeinwerkDataExploration_ChartType'),
    "onUpdate:modelValue": _cache[1] || (_cache[1] = $event => _ctx.$emit('chart-type', $event))
  }, null, 8, ["options", "model-value", "label"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.note ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", ResultChartvue_type_template_id_44a94558_hoisted_7, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.note), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), _ctx.chartType === 'trend' && _ctx.trendLoading ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", ResultChartvue_type_template_id_44a94558_hoisted_8, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_ActivityIndicator, {
    loading: true,
    "loading-message": _ctx.translate('FeinwerkDataExploration_LoadingTrend')
  }, null, 8, ["loading-message"])])) : _ctx.noPointArchived ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", ResultChartvue_type_template_id_44a94558_hoisted_9, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.noPointArchived)) + " ", 1), _ctx.showTypeSwitch ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_TrendNoneBars')), 1)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : _ctx.chartType === 'donut' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", ResultChartvue_type_template_id_44a94558_hoisted_10, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("svg", {
    class: "fwde-chart__donut-svg",
    viewBox: "0 0 200 200",
    width: "200",
    height: "200",
    role: "img",
    "aria-label": _ctx.donutLabel
  }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.donut.slices, (slice, index) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("path", {
      key: index,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(['fwde-chart__slice', _ctx.sliceColour(slice, index)]),
      d: _ctx.donutPath(index)
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("title", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sliceTitle(slice)), 1)], 10, ResultChartvue_type_template_id_44a94558_hoisted_12);
  }), 128)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("text", ResultChartvue_type_template_id_44a94558_hoisted_13, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.format(_ctx.donut.total)), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("text", ResultChartvue_type_template_id_44a94558_hoisted_14, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.metricName), 1)], 8, ResultChartvue_type_template_id_44a94558_hoisted_11)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("ul", ResultChartvue_type_template_id_44a94558_hoisted_15, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.donut.slices, (slice, index) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
      key: index
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(['fwde-chart__swatch', _ctx.sliceColour(slice, index)]),
      "aria-hidden": "true"
    }, null, 2), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
      class: "fwde-chart__donut-name",
      title: _ctx.titleText(_ctx.sliceName(slice))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sliceName(slice)), 9, ResultChartvue_type_template_id_44a94558_hoisted_16), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", ResultChartvue_type_template_id_44a94558_hoisted_17, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.format(slice.value)), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", ResultChartvue_type_template_id_44a94558_hoisted_18, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sharePercent(slice.share)), 1)]);
  }), 128))])])) : _ctx.chartType !== 'trend' || _ctx.model.series.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", ResultChartvue_type_template_id_44a94558_hoisted_19, [_ctx.hostCaption ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", ResultChartvue_type_template_id_44a94558_hoisted_20, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.hostCaption), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("svg", {
    class: "fwde-chart__svg",
    width: _ctx.width,
    height: _ctx.height,
    viewBox: `0 0 ${_ctx.width} ${_ctx.height}`,
    role: "img",
    "aria-label": _ctx.ariaLabel,
    tabindex: _ctx.model.type === 'line' ? 0 : undefined,
    onMouseleave: _cache[2] || (_cache[2] = $event => _ctx.hoverIndex = null),
    onBlur: _cache[3] || (_cache[3] = $event => _ctx.hoverIndex = null),
    onFocus: _cache[4] || (_cache[4] = (...args) => _ctx.onFocus && _ctx.onFocus(...args)),
    onKeydown: _cache[5] || (_cache[5] = (...args) => _ctx.onKey && _ctx.onKey(...args))
  }, [_ctx.model.type === 'bar' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("g", ResultChartvue_type_template_id_44a94558_hoisted_22, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.model.scale.ticks, tick => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("g", {
      key: `grid${tick}`
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("line", {
      class: "fwde-chart__grid",
      x1: _ctx.barX(tick),
      x2: _ctx.barX(tick),
      y1: _ctx.TOP,
      y2: _ctx.barAreaBottom
    }, null, 8, ResultChartvue_type_template_id_44a94558_hoisted_23), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("text", {
      class: "fwde-chart__tick",
      x: _ctx.barX(tick),
      y: _ctx.barAreaBottom + 16,
      "text-anchor": "middle"
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.formatTick(tick)), 9, ResultChartvue_type_template_id_44a94558_hoisted_24)]);
  }), 128)), _ctx.model.series.length > 1 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.model.categories, (category, index) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("g", {
      key: `group${index}`,
      class: "fwde-chart__group"
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("text", {
      class: "fwde-chart__category",
      x: _ctx.labelX,
      y: _ctx.labelsAbove ? _ctx.barY(index) + _ctx.LABEL_MIDDLE : _ctx.barY(index) + _ctx.bandHeight / 2,
      "text-anchor": _ctx.labelsAbove ? 'start' : 'end',
      "dominant-baseline": "central"
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.shownLabels[index]), 9, ResultChartvue_type_template_id_44a94558_hoisted_25), _ctx.firstLine ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("text", {
      key: 0,
      class: "fwde-chart__category-more",
      x: _ctx.labelX,
      y: _ctx.barY(index) + _ctx.LABEL_MIDDLE + _ctx.MORE_LINE,
      "dominant-baseline": "central"
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.moreLabels[index]), 9, ResultChartvue_type_template_id_44a94558_hoisted_26)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.model.series, (series, seriesIndex) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("g", {
        key: `group${index}-${seriesIndex}`
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("title", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.groupTitle(series, series.points[index])), 1), series.points[index].value !== null ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: 0
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("rect", {
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(['fwde-chart__bar', ..._ctx.seriesClasses(seriesIndex, series)]),
        "data-name": _ctx.seriesColourName(seriesIndex, series),
        x: Math.min(_ctx.barX(0), _ctx.barX(series.points[index].value || 0)),
        y: _ctx.groupBarY(index, seriesIndex),
        width: Math.max(1, Math.abs(_ctx.barX(series.points[index].value || 0) - _ctx.barX(0))),
        height: _ctx.GROUP_BAR_HEIGHT - 2,
        rx: "2"
      }, null, 10, ResultChartvue_type_template_id_44a94558_hoisted_27), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("text", {
        class: "fwde-chart__value fwde-chart__value--grouped",
        x: Math.max(_ctx.barX(0), _ctx.barX(series.points[index].value || 0)) + 6,
        y: _ctx.groupBarY(index, seriesIndex) + (_ctx.GROUP_BAR_HEIGHT - 2) / 2,
        "dominant-baseline": "central"
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.format(series.points[index].value)), 9, ResultChartvue_type_template_id_44a94558_hoisted_28)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
    }), 128))]);
  }), 128)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.model.series.length > 1 ? [] : _ctx.model.series[0].points, (point, index) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("g", {
      key: `bar${index}`
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("title", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(point.label) + ": " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.format(point.value)), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("text", {
      class: "fwde-chart__category",
      x: _ctx.labelX,
      y: _ctx.labelsAbove ? _ctx.barY(index) + _ctx.LABEL_MIDDLE : _ctx.barY(index) + _ctx.BAR_HEIGHT / 2,
      "text-anchor": _ctx.labelsAbove ? 'start' : 'end',
      "dominant-baseline": "central"
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.shownLabels[index]), 9, ResultChartvue_type_template_id_44a94558_hoisted_29), _ctx.firstLine ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("text", {
      key: 0,
      class: "fwde-chart__category-more",
      x: _ctx.labelX,
      y: _ctx.barY(index) + _ctx.LABEL_MIDDLE + _ctx.MORE_LINE,
      "dominant-baseline": "central"
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.moreLabels[index]), 9, ResultChartvue_type_template_id_44a94558_hoisted_30)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("rect", {
      class: "fwde-chart__bar fwde-chart__series-1",
      x: Math.min(_ctx.barX(0), _ctx.barX(point.value || 0)),
      y: _ctx.barTop(index) + 3,
      width: Math.max(1, Math.abs(_ctx.barX(point.value || 0) - _ctx.barX(0))),
      height: _ctx.BAR_HEIGHT - 6,
      rx: "2"
    }, null, 8, ResultChartvue_type_template_id_44a94558_hoisted_31), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("text", {
      class: "fwde-chart__value",
      x: Math.max(_ctx.barX(0), _ctx.barX(point.value || 0)) + 6,
      y: _ctx.barTop(index) + _ctx.BAR_HEIGHT / 2,
      "dominant-baseline": "central"
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.format(point.value)), 9, ResultChartvue_type_template_id_44a94558_hoisted_32)]);
  }), 128))])) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("g", ResultChartvue_type_template_id_44a94558_hoisted_33, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.model.scale.ticks, tick => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("g", {
      key: `grid${tick}`
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("line", {
      class: "fwde-chart__grid",
      x1: _ctx.LINE_LEFT,
      x2: _ctx.width - _ctx.LINE_RIGHT,
      y1: _ctx.lineY(tick),
      y2: _ctx.lineY(tick)
    }, null, 8, ResultChartvue_type_template_id_44a94558_hoisted_34), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("text", {
      class: "fwde-chart__tick fwde-chart__value-tick",
      x: _ctx.LINE_LEFT - 8,
      y: _ctx.lineY(tick),
      "text-anchor": "end",
      "dominant-baseline": "central"
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.formatTick(tick)), 9, ResultChartvue_type_template_id_44a94558_hoisted_35)]);
  }), 128)), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.model.categories, (category, index) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withDirectives"])((Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("text", {
      key: `cat${index}`,
      class: "fwde-chart__tick fwde-chart__category-tick",
      x: _ctx.axisLabelPlace(_ctx.lineX(index), _ctx.axisLabel(category), _ctx.width).x,
      y: _ctx.LINE_HEIGHT - 10,
      "text-anchor": _ctx.axisLabelPlace(_ctx.lineX(index), _ctx.axisLabel(category), _ctx.width).anchor
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.axisLabel(category)), 9, ResultChartvue_type_template_id_44a94558_hoisted_36)), [[external_commonjs_vue_commonjs2_vue_root_Vue_["vShow"], _ctx.axis.ticks.includes(index)]]);
  }), 128)), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.model.categories, (category, index) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: `daygrid${index}`
    }, [_ctx.axis.ticks.includes(index) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("line", {
      key: 0,
      class: "fwde-chart__grid fwde-chart__day-grid",
      x1: _ctx.lineX(index),
      x2: _ctx.lineX(index),
      y1: _ctx.LINE_TOP,
      y2: _ctx.LINE_HEIGHT - _ctx.LINE_BOTTOM
    }, null, 8, ResultChartvue_type_template_id_44a94558_hoisted_37)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64);
  }), 128)), _ctx.change ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("g", ResultChartvue_type_template_id_44a94558_hoisted_38, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("line", {
    x1: _ctx.change.x,
    x2: _ctx.change.x,
    y1: _ctx.LINE_TOP,
    y2: _ctx.LINE_HEIGHT - _ctx.LINE_BOTTOM
  }, null, 8, ResultChartvue_type_template_id_44a94558_hoisted_39), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("text", {
    x: _ctx.axisLabelPlace(_ctx.change.x, _ctx.change.date, _ctx.width).x,
    y: _ctx.LINE_TOP - 3,
    "text-anchor": _ctx.axisLabelPlace(_ctx.change.x, _ctx.change.date, _ctx.width).anchor
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.change.date), 9, ResultChartvue_type_template_id_44a94558_hoisted_40)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.model.series, (series, seriesIndex) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("g", {
      key: `series${seriesIndex}`,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(_ctx.seriesClasses(seriesIndex, series)),
      "data-name": _ctx.seriesColourName(seriesIndex, series)
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("path", {
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
        'fwde-chart__line': true,
        'fwde-chart__line--dashed': series.dashed
      }),
      d: _ctx.paths[seriesIndex].whole
    }, null, 10, ResultChartvue_type_template_id_44a94558_hoisted_42), _ctx.paths[seriesIndex].partial ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("path", {
      key: 0,
      class: "fwde-chart__line fwde-chart__line--partial",
      d: _ctx.paths[seriesIndex].partial
    }, null, 8, ResultChartvue_type_template_id_44a94558_hoisted_43)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(series.points, (point, index) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: `point${index}`
      }, [point.value !== null && _ctx.showsDot(series.points, index) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("circle", {
        key: 0,
        class: "fwde-chart__point",
        cx: _ctx.lineX(index),
        cy: _ctx.lineY(point.value),
        r: "3.5"
      }, null, 8, ResultChartvue_type_template_id_44a94558_hoisted_44)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64);
    }), 128))], 10, ResultChartvue_type_template_id_44a94558_hoisted_41);
  }), 128)), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.model.categories, (category, index) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("rect", {
      key: `hover${index}`,
      class: "fwde-chart__hover",
      x: _ctx.hoverX(index),
      y: _ctx.LINE_TOP,
      width: _ctx.hoverWidth,
      height: _ctx.LINE_HEIGHT - _ctx.LINE_TOP - _ctx.LINE_BOTTOM,
      tabindex: "-1",
      onMouseenter: $event => _ctx.hoverIndex = index,
      onFocus: $event => _ctx.hoverIndex = index
    }, null, 40, ResultChartvue_type_template_id_44a94558_hoisted_45);
  }), 128))]))], 40, ResultChartvue_type_template_id_44a94558_hoisted_21)), _ctx.model.type === 'line' && _ctx.hoverIndex !== null && _ctx.tooltipRows.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    key: 1,
    class: "ui-tooltip fwde-chart__tooltip",
    style: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeStyle"])(_ctx.tooltipStyle),
    role: "presentation"
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", ResultChartvue_type_template_id_44a94558_hoisted_46, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("h3", ResultChartvue_type_template_id_44a94558_hoisted_47, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.tooltipTitle), 1), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.tooltipRows, row => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
      key: row.key,
      class: "fwde-chart__tooltip-row"
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])([...row.classes, 'tooltip-series-color']),
      "data-name": row.colourName
    }, null, 10, ResultChartvue_type_template_id_44a94558_hoisted_48), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("strong", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(row.value), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(row.label), 1)]);
  }), 128))])], 4)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.axisTitle && _ctx.model.type === 'line' && !(_ctx.chartType === 'trend' && _ctx.trendLoading) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", _hoisted_49, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.axisTitle), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.showsLegend && !_ctx.noPointArchived && !(_ctx.chartType === 'trend' && _ctx.trendLoading) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("ul", _hoisted_50, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.model.series, (series, seriesIndex) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
      key: `${seriesIndex}-${series.label}`,
      class: "fwde-chart__legend-item"
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])([..._ctx.seriesClasses(seriesIndex, series), 'fwde-chart__swatch', {
        'fwde-chart__swatch--dashed': series.dashed
      }]),
      "data-name": _ctx.seriesColourName(seriesIndex, series),
      "aria-hidden": "true"
    }, null, 10, _hoisted_51), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(series.label), 1)]);
  }), 128))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 512);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ResultChart.vue?vue&type=template&id=44a94558

// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/chart.ts






/** First dimensions shown as a line over time instead of bars. */
const TIME_DIMENSIONS = ['date', 'hour', 'weekday'];
const NICE_STEPS = [1, 2, 2.5, 5, 10];
/** The title of the result: the names of its dimensions, e.g. "Channel type × Browser". */
function resultTitle(state, catalog) {
  return state.dimensions.map(id => {
    var _catalog$dimensions$f;
    return ((_catalog$dimensions$f = catalog.dimensions.find(d => d.id === id)) === null || _catalog$dimensions$f === void 0 ? void 0 : _catalog$dimensions$f.name) || id;
  }).join(' × ');
}
/** Readable steps between axis labels: days, weeks, fortnights; hours in parts of a day. */
const LABEL_STEPS = {
  day: [1, 2, 7, 14, 28],
  hour: [1, 2, 3, 4, 6, 12]
};
/**
 * Every how many categories the time axis is labelled: the smallest readable step whose labels
 * do not overlap (days weekly as in Matomo's graphs, always on the first day's weekday). When even
 * the largest step does not fit, the first and the last category, or only the first.
 *
 * @param plotWidth the width from the first to the last category, in pixels
 * @param labelWidth the width one label needs, gap included
 */
function axisLabelStep(count, plotWidth, labelWidth, kind) {
  if (count <= 1) {
    return 1;
  }
  const spacing = plotWidth / (count - 1);
  const steps = kind === 'other' ? Array.from({
    length: count - 1
  }, (_, i) => i + 1) : LABEL_STEPS[kind].filter(step => step < count);
  const fitting = steps.find(step => step * spacing >= labelWidth);
  if (fitting !== undefined) {
    return fitting;
  }
  return plotWidth >= labelWidth ? count - 1 : count;
}
/** Readable steps between months, counted from a January where two labels or more come of it. */
const MONTH_STEPS = [1, 2, 3, 6, 12, 24, 60];
/** The categories (days or months, YYYY-MM-DD) at which a month starts, as many as have room. */
function monthTicks(categories, plotWidth, labelWidth, kind) {
  const spacing = plotWidth / Math.max(1, categories.length - 1) * (kind === 'month' ? 1 : 28);
  const step = MONTH_STEPS.find(months => months * spacing >= labelWidth);
  if (step === undefined) {
    return [];
  }
  const starts = categories.map((_, index) => index).filter(index => kind === 'month' || categories[index].endsWith('-01'));
  const fromJanuary = starts.filter(index => {
    const [year, month] = categories[index].split('-').map(Number);
    return (year * 12 + month - 1) % step === 0;
  });
  return fromJanuary.length > 1 ? fromJanuary : starts.filter((_, month) => month % step === 0);
}
/**
 * Which categories the time axis labels. Days and hours as axisLabelStep() says; the days of a
 * long period, and months, by the months that start there (`months`: the labels name the month).
 *
 * @param plotWidth the width from the first to the last category, in pixels
 * @param labelWidth the width one label of a category needs, gap included
 * @param monthWidth the width the label of a month needs, gap included
 */
function axisTicks(categories, plotWidth, labelWidth, monthWidth, kind) {
  const step = axisLabelStep(categories.length, plotWidth, labelWidth, kind === 'month' ? 'other' : kind);
  if (kind === 'month' || kind === 'day' && !LABEL_STEPS.day.includes(step)) {
    const ticks = monthTicks(categories, plotWidth, monthWidth, kind);
    if (ticks.length > 1) {
      return {
        ticks,
        months: true
      };
    }
  }
  return {
    ticks: categories.map((_, index) => index).filter(index => index % step === 0),
    months: false
  };
}
/**
 * Where a time axis label of 11 pixels stands: centred below its point, or ending with the chart
 * where half of it would pass the right edge (a cut "Sun, Dec 20" reads as another day).
 */
function axisLabelPlace(x, label, width) {
  return x + label.length * 6.5 / 2 > width ? {
    x: width,
    anchor: 'end'
  } : {
    x,
    anchor: 'middle'
  };
}
/** A trend is possible without a time dimension (with one, the chart has a time axis already). */
function canTrend(state) {
  return !state.dimensions.some(id => TIME_DIMENSIONS.includes(id));
}
/** Two rows or more; one row when its trend can be shown (with the state). */
function canChart(rowCount, state) {
  return rowCount >= 2 || rowCount === 1 && state !== undefined && canTrend(state);
}
/**
 * Both where a chart makes sense, the table otherwise; a chosen view only while it is possible.
 * One row (its trend) shows the table unless a chart view was chosen.
 */
function effectiveView(state, rowCount) {
  if (rowCount >= 2) {
    return state.view || 'both';
  }
  return canChart(rowCount, state) ? state.view || 'table' : 'table';
}
/** The chosen chart metric, else the sorted metric, else the first metric. */
function chartMetricFor(state) {
  if (state.chartMetric && state.metrics.includes(state.chartMetric)) {
    return state.chartMetric;
  }
  return state.metrics.includes(state.sort) ? state.sort : state.metrics[0];
}
function finite(value) {
  return Number.isFinite(value) ? value : 0;
}
/** Rounds to the precision of the step, so ticks print as 0.3 and not 0.30000000000000004. */
function round(value, step) {
  const decimals = Math.min(20, Math.max(0, -Math.floor(Math.log10(step)) + 2));
  return Number(value.toFixed(decimals));
}
const UNIT_SCALE = {
  min: 0,
  max: 1,
  ticks: [0, 0.2, 0.4, 0.6, 0.8, 1]
};
/**
 * An axis from zero (or the smallest negative value) to a round maximum with about `tickCount`
 * steps; whole-number steps for counts.
 */
function niceScale(minValue, maxValue, tickCount = 5, integer = false) {
  const low = Math.min(finite(minValue), 0);
  const high = Math.max(finite(maxValue), 0);
  const span = high - low;
  if (span < 1e-9) {
    return UNIT_SCALE;
  }
  if (!Number.isFinite(span) || Math.max(-low, high) > 1e300) {
    // too large for round steps (e.g. an event value near the largest number)
    return {
      min: low,
      max: high,
      ticks: [low, high]
    };
  }
  const raw = span / Math.max(1, tickCount);
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const candidates = NICE_STEPS.map(s => s * magnitude).filter(s => !integer || Number.isInteger(s));
  const fallback = integer ? Math.max(1, Math.ceil(raw)) : 10 * magnitude;
  const step = candidates.find(s => s >= raw) || fallback;
  const min = round(Math.floor(low / step) * step, step);
  const max = round(Math.ceil(high / step) * step, step);
  const count = Math.min(50, Math.round((max - min) / step));
  const ticks = Array.from({
    length: count + 1
  }, (_, i) => round(min + i * step, step));
  return {
    min,
    max,
    ticks
  };
}
/** a cell's number, or null for a missing or empty one (never NaN) */
function numberOrNull(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}
function chart_valueOf(row, metric) {
  const value = Number(row[metric]);
  return Number.isFinite(value) ? value : 0;
}
/** Position on the time axis: dates as they are, hours and weekdays as Matomo orders them. */
function timeOrder(dimension, weekdayNames, hourLabels) {
  if (dimension === 'hour') {
    return label => {
      const index = hourLabels.indexOf(label);
      return index < 0 ? parseInt(label, 10) : index;
    };
  }
  if (dimension === 'weekday') {
    return label => {
      const index = weekdayNames.indexOf(label);
      return index < 0 ? weekdayNames.length : index;
    };
  }
  return label => label;
}
function compareKeys(a, b) {
  if (typeof a === 'number' && typeof b === 'number') {
    return (Number.isNaN(a) ? Infinity : a) - (Number.isNaN(b) ? Infinity : b);
  }
  return String(a).localeCompare(String(b));
}
/**
 * a bar's label: the row's dimension values joined; a URL column whose values all share one host
 * (`hosts`) by its path, as the tables show it (tooltips keep the whole URL)
 */
function rowLabel(row, hosts = {}) {
  return LABEL_COLUMNS.filter(column => row[column] !== undefined).map(column => String(withoutHost(row[column], hosts[column]))).join(LABEL_JOIN);
}
function barModel(rows, metric, maxBars, tickCount, hosts) {
  const top = [...rows].sort((a, b) => chart_valueOf(b, metric) - chart_valueOf(a, metric)).slice(0, maxBars);
  const values = top.map(row => chart_valueOf(row, metric));
  return {
    type: 'bar',
    categories: top.map(row => rowLabel(row, hosts)),
    series: [{
      label: metric,
      points: top.map(row => ({
        label: rowLabel(row),
        value: chart_valueOf(row, metric)
      }))
    }],
    omittedRows: Math.max(0, rows.length - maxBars),
    omittedSeries: 0,
    incomplete: false,
    gaps: false,
    scale: niceScale(Math.min(...values), Math.max(...values), tickCount, isInteger(metric))
  };
}
function lineModel(rows, metric, order, /** every value of the time axis when missing values are real zeros, else null */
allCategories, zeroForMissing, complete, maxSeries, tickCount, metricName) {
  const present = rows.map(row => String(row.label));
  const categories = [...new Set([...(allCategories || []), ...present])].sort((a, b) => compareKeys(order(a), order(b)));
  const hasSecond = rows.some(row => row.secondary_label !== undefined);
  const groups = new Map();
  rows.forEach(row => {
    const key = hasSecond ? String(row.secondary_label) : metricName;
    groups.set(key, [...(groups.get(key) || []), row]);
  });
  // the largest values of the second dimension by their total, ties by name
  const ranked = [...groups.entries()].map(([label, groupRows]) => ({
    label,
    groupRows,
    total: groupRows.reduce((sum, row) => sum + chart_valueOf(row, metric), 0)
  })).sort((a, b) => b.total - a.total || a.label.localeCompare(b.label));
  const kept = ranked.slice(0, maxSeries);
  const missing = zeroForMissing ? 0 : null;
  const series = kept.map(({
    label,
    groupRows
  }) => ({
    label,
    points: categories.map(category => {
      const row = groupRows.find(r => String(r.label) === category);
      return {
        label: category,
        value: row ? chart_valueOf(row, metric) : missing
      };
    })
  }));
  const values = series.flatMap(s => s.points.map(p => p.value)).filter(value => value !== null);
  return {
    type: 'line',
    categories,
    series,
    omittedRows: 0,
    omittedSeries: ranked.length - kept.length,
    incomplete: !complete,
    gaps: complete && series.some(s => s.points.some(p => p.value === null)),
    scale: niceScale(Math.min(0, ...values), Math.max(0, ...values), tickCount, isInteger(metric))
  };
}
/**
 * The bar chart of a pivot: the largest rows by the metric's total,
 * one bar per pivot value (no bars for Others and Total).
 */
function pivotBarModel(rows, values, metric, maxBars, tickCount, hosts) {
  const top = [...rows].sort((a, b) => {
    var _numberOrNull, _numberOrNull2;
    return ((_numberOrNull = numberOrNull(b[metric])) !== null && _numberOrNull !== void 0 ? _numberOrNull : 0) - ((_numberOrNull2 = numberOrNull(a[metric])) !== null && _numberOrNull2 !== void 0 ? _numberOrNull2 : 0);
  }).slice(0, maxBars);
  const series = values.map((value, n) => ({
    label: value.label,
    points: top.map(row => ({
      label: rowLabel(row),
      value: numberOrNull(row[`${metric}__p${n + 1}`])
    }))
  }));
  const numbers = series.flatMap(s => s.points.map(p => p.value)).filter(value => value !== null);
  return {
    type: 'bar',
    categories: top.map(row => rowLabel(row, hosts)),
    series,
    omittedRows: Math.max(0, rows.length - maxBars),
    omittedSeries: 0,
    incomplete: false,
    gaps: false,
    scale: niceScale(Math.min(0, ...numbers), Math.max(0, ...numbers), tickCount, isInteger(metric))
  };
}
/**
 * The bar chart while comparing: the largest rows of the own view by the metric, one series per
 * comparison column (own view first), coloured as Matomo's comparison series; a compared period
 * carries its change for the tooltip.
 */
function compareBarModel(rows, columns, metric, options) {
  const {
    maxBars = 10,
    tickCount = 5,
    hosts = {}
  } = options;
  const data = rows.filter(row => !row.fwde_total);
  const top = [...data].sort((a, b) => {
    var _numberOrNull3, _numberOrNull4;
    return ((_numberOrNull3 = numberOrNull(b[metric])) !== null && _numberOrNull3 !== void 0 ? _numberOrNull3 : 0) - ((_numberOrNull4 = numberOrNull(a[metric])) !== null && _numberOrNull4 !== void 0 ? _numberOrNull4 : 0);
  }).slice(0, maxBars);
  const series = columns.map((column, n) => ({
    label: columnLabel(column),
    comparison: true,
    points: top.map(row => {
      const point = {
        label: rowLabel(row),
        value: numberOrNull(row[valueKey(metric, n)])
      };
      if (column.kind === 'period' || column.kind === 'both') {
        point.change = numberOrNull(row[changeKey(metric, n)]);
      }
      return point;
    })
  }));
  const values = series.flatMap(s => s.points.map(p => p.value)).filter(value => value !== null);
  return {
    type: 'bar',
    categories: top.map(row => rowLabel(row, hosts)),
    series,
    omittedRows: Math.max(0, data.length - maxBars),
    omittedSeries: 0,
    incomplete: false,
    gaps: false,
    scale: niceScale(Math.min(0, ...values), Math.max(0, ...values), tickCount, isInteger(metric))
  };
}
/**
 * The hint above a compared chart (translation key, '' for none): grouped bars show every column
 * themselves; the lines of a time dimension and the trend show column totals; a time dimension in
 * second place shows the own view.
 */
function compareChartHint(state, chartType, columnCount) {
  const [first, second] = state.dimensions;
  const singleTime = TIME_DIMENSIONS.includes(first) && second === undefined;
  if (chartType === 'trend' || singleTime && columnCount > 1) {
    return 'FeinwerkDataExploration_CompareTrendHint';
  }
  if (state.dimensions.some(id => TIME_DIMENSIONS.includes(id))) {
    return 'FeinwerkDataExploration_CompareChartHint';
  }
  return columnCount > 1 ? '' : 'FeinwerkDataExploration_CompareChartHint';
}
/**
 * The chart of a result: a line over time when a dimension is a time dimension (the first one when
 * both are; one line per value of the other dimension), otherwise one bar per row. Values are never
 * added up, so every metric works.
 *
 * A missing point is zero only when the result is complete (not cut at the row limit), no metric
 * filter removed rows and the metric is a count or a sum; then every hour, weekday and day of the
 * period is on the axis. Otherwise it is a gap.
 */
function chartModel(rows, state, metric, options) {
  const {
    weekdayNames,
    hourLabels = [],
    periodDays = null,
    complete = true,
    tickCount = 5,
    maxBars = 20,
    pivotValues = [],
    hosts = {}
  } = options;
  let {
    maxSeries = 5
  } = options;
  const own = rows.filter(row => !row.fwde_total);
  // the first time dimension is the axis, one line per value of the others ("Browser x Date": one
  // line per browser)
  const axis = state.dimensions.findIndex(id => TIME_DIMENSIONS.includes(id));
  if (pivotValues.length && (axis < 0 || state.dimensions.length > 1)) {
    return pivotBarModel(own, pivotValues, metric, Math.min(maxBars, 10), tickCount, hosts);
  }
  if (axis < 0) {
    return barModel(own, metric, maxBars, tickCount, hosts);
  }
  const dimension = state.dimensions[axis];
  const columns = labelColumns(state.dimensions.length);
  let data = own;
  if (pivotValues.length) {
    // a single time dimension with a pivot: one line per pivot value
    maxSeries = pivotValues.length;
    data = own.flatMap(row => pivotValues.map((value, n) => ({
      label: row.label,
      secondary_label: value.label,
      [metric]: row[`${metric}__p${n + 1}`]
    })));
  } else if (columns.length > 1) {
    data = own.map(row => Object.assign(Object.assign({}, row), {}, {
      label: row[columns[axis]],
      secondary_label: columns.filter((_, i) => i !== axis).map(c => String(row[c])).join(' · ')
    }));
  }
  const metricFilter = state.filters.some(f => NUMBER_OPERATORS.includes(f.operator));
  const zeroForMissing = complete && !metricFilter && metricMeta_zeroForMissing(metric);
  let allCategories = null;
  if (zeroForMissing) {
    if (dimension === 'hour' && hourLabels.length === 24) {
      allCategories = hourLabels;
    } else if (dimension === 'weekday' && weekdayNames.length === 7) {
      allCategories = weekdayNames;
    } else if (dimension === 'date') {
      allCategories = periodDays;
    }
  }
  return lineModel(data, metric, timeOrder(dimension, weekdayNames, hourLabels), allCategories, zeroForMissing, complete, maxSeries, tickCount, options.metricName || metric);
}
function coordinate(value) {
  return String(Math.round(value * 10) / 10);
}
/** SVG path through the values; a null value ends the line, the next value starts a new one. */
function linePath(values, x, y) {
  const parts = [];
  let drawing = false;
  values.forEach((value, index) => {
    if (value === null) {
      drawing = false;
      return;
    }
    parts.push(`${drawing ? 'L' : 'M'}${coordinate(x(index))},${coordinate(y(value))}`);
    drawing = true;
  });
  return parts.join(' ');
}
/**
 * A line in two paths: the way between whole points, and the way to and from a point that lacks
 * days of its week or month, which is drawn in another pattern (it would look like a fall).
 */
function linePaths(points, x, y) {
  const ways = [];
  let drawing = false;
  points.forEach((point, index) => {
    const before = points[index - 1];
    const isWay = !!before && before.value !== null && point.value !== null && !!(before.partial || point.partial);
    if (isWay) {
      const [from, to] = [before.value, point.value];
      const start = `M${coordinate(x(index - 1))},${coordinate(y(from))} `;
      ways.push(`${drawing ? '' : start}L${coordinate(x(index))},${coordinate(y(to))}`);
    }
    drawing = isWay;
  });
  return {
    whole: linePath(points.map(point => point.partial ? null : point.value), x, y),
    partial: ways.join(' ')
  };
}
/** the fewest characters a dimension keeps when a label is cut per dimension */
const MIN_PART_CHARS = 6;
/** the fewest characters a cut takes from a dimension: the ellipsis costs one of them */
const MIN_CUT = 3;
/** text cut to a number of characters with an ellipsis in the middle */
function cutMiddle(text, maxChars) {
  if (text.length <= maxChars) {
    return text;
  }
  const keep = Math.max(0, maxChars - 1);
  const tail = Math.floor(keep / 2);
  return `${text.slice(0, keep - tail)}…${tail > 0 ? text.slice(-tail) : ''}`;
}
/**
 * How many characters each dimension may show, so that dimensions of these lengths fit into room:
 * characters come from the longest dimension first (from one already cut when two are equal), a
 * dimension's first cut takes at least MIN_CUT and none goes below MIN_PART_CHARS.
 */
function dimensionBudgets(lengths, room) {
  const budgets = [...lengths];
  let excess = budgets.reduce((sum, n) => sum + n, 0) - room;
  while (excess > 0) {
    let pick = -1;
    budgets.forEach((budget, index) => {
      if (budget <= MIN_PART_CHARS) {
        return;
      }
      const cut = budget < lengths[index];
      const best = pick < 0 ? -1 : budgets[pick];
      const pickUncut = pick >= 0 && budgets[pick] === lengths[pick];
      if (budget > best || budget === best && cut && pickUncut) {
        pick = index;
      }
    });
    if (pick < 0) {
      break;
    }
    const step = budgets[pick] === lengths[pick] ? MIN_CUT : 1;
    const taken = Math.min(step, budgets[pick] - MIN_PART_CHARS);
    budgets[pick] -= taken;
    excess -= taken;
  }
  return budgets;
}
/** a dimension's value within its budget: one just over it loses MIN_CUT characters all the same */
function cutPart(part, budget) {
  if (part.length <= budget) {
    return part;
  }
  return cutMiddle(part, Math.min(budget, Math.max(MIN_PART_CHARS, part.length - MIN_CUT)));
}
/**
 * The labels of a chart, each cut to a number of characters with an ellipsis in the middle, so
 * labels that start alike (URLs) keep their different ends. Labels of several dimensions are cut
 * per dimension, with one room per dimension for all labels: a value reads the same in every row,
 * each dimension keeps its start and end (rows that differ only in a middle one stay apart), and a
 * dimension whose values fit stays whole and leaves the room to the longer ones. Where there is no
 * room for a readable piece of every dimension, or a label splits into another number of parts than
 * dimensions (a value that holds the join itself), that label is cut on its own. Labels that all
 * fit stay whole, though the longest values of the dimensions may sit in different rows.
 */
function truncateLabels(labels, maxChars, dimensions) {
  if (labels.every(label => label.length <= maxChars)) {
    return labels;
  }
  const split = labels.map(label => label.split(LABEL_JOIN));
  const counts = split.map(parts => parts.length);
  const count = dimensions !== null && dimensions !== void 0 ? dimensions : Math.max(0, ...counts);
  const room = maxChars - LABEL_JOIN.length * (count - 1);
  const shared = count > 1 && room >= count * MIN_PART_CHARS;
  const lengths = Array.from({
    length: count
  }, (_, index) => Math.max(0, ...split.filter(parts => parts.length === count).map(parts => parts[index].length)));
  const budgets = shared ? dimensionBudgets(lengths, room) : [];
  return labels.map((label, index) => {
    if (label.length <= maxChars && !(shared && counts[index] === count)) {
      return label;
    }
    if (shared && counts[index] === count) {
      return split[index].map((part, p) => cutPart(part, budgets[p])).join(LABEL_JOIN);
    }
    const parts = split[index];
    const ownRoom = maxChars - LABEL_JOIN.length * (parts.length - 1);
    if (parts.length < 2 || ownRoom < parts.length * MIN_PART_CHARS) {
      return cutPart(label, maxChars);
    }
    const own = dimensionBudgets(parts.map(part => part.length), ownRoom);
    return parts.map((part, p) => cutPart(part, own[p])).join(LABEL_JOIN);
  });
}
/**
 * How many dimensions of these labels stand on the first of two lines, the others on the second:
 * the split that cuts the least, the first dimension alone when that cuts nothing more. 0 when
 * every label fits on one line.
 */
function firstLineDimensions(labels, maxChars, dimensions) {
  if (dimensions < 2 || labels.every(label => label.length <= maxChars)) {
    return 0;
  }
  const split = labels.map(label => label.split(LABEL_JOIN)).filter(parts => parts.length === dimensions);
  const lengths = Array.from({
    length: dimensions
  }, (_, index) => Math.max(0, ...split.map(parts => parts[index].length)));
  const cut = line => Math.max(0, line.reduce((sum, n) => sum + n, 0) + LABEL_JOIN.length * (line.length - 1) - maxChars);
  let best = 1;
  let least = Infinity;
  for (let first = 1; first < dimensions; first += 1) {
    const both = cut(lengths.slice(0, first)) + cut(lengths.slice(first));
    if (both < least) {
      best = first;
      least = both;
    }
  }
  return best;
}
/** one label cut as truncateLabels cuts it among others of its kind */
function truncateLabel(label, maxChars) {
  return truncateLabels([label], maxChars)[0];
}
// "All other rows": the table's own "Others" row starts after its row limit, the donut's rest
// after its slices, so the two never share a name with different numbers
const DONUT_OTHERS_LABEL = 'FeinwerkDataExploration_DonutRest';
/**
 * The donut of one count or sum: the largest rows (at most maxSlices) and "Others" for the rest
 * of the shown rows plus the exact rest of a cut table (others, null when not calculated).
 */
function donutModel(rows, metric, others, maxSlices = 9) {
  const values = rows.map(row => ({
    label: rowLabel(row),
    value: Number(row[metric]) || 0
  })).filter(entry => entry.value > 0).sort((a, b) => b.value - a.value);
  const top = values.slice(0, maxSlices);
  const rest = values.slice(maxSlices).reduce((sum, entry) => sum + entry.value, 0) + (others !== null && others > 0 ? others : 0);
  const parts = rest > 0 ? [...top, {
    label: DONUT_OTHERS_LABEL,
    value: rest,
    others: true
  }] : top;
  const total = parts.reduce((sum, entry) => sum + entry.value, 0);
  return {
    slices: parts.map(entry => Object.assign(Object.assign({}, entry), {}, {
      share: total > 0 ? entry.value / total : 0
    })),
    total
  };
}
/**
 * Why the donut cannot show the chart metric (a lang key), null when it can: only counts and
 * sums, only rows that add up to the total, not while comparing. A cut table's rest is calculated
 * for all its metrics at once, so there every one of them has to add up.
 */
function donutBlocker(state, catalog, metric, comparing, cut = false) {
  if (comparing) {
    return 'FeinwerkDataExploration_DonutNotWhileComparing';
  }
  if (state.pivot) {
    // with a pivot the chart offers bars only
    return 'FeinwerkDataExploration_ReasonNotWithPivot';
  }
  if (!hasShare(metric)) {
    return 'FeinwerkDataExploration_DonutNeedsCount';
  }
  if (cut ? !addsUp(state, catalog) : !metricAddsUp(state, catalog, metric)) {
    return 'FeinwerkDataExploration_DonutNeedsSum';
  }
  return null;
}
/**
 * The chart that shows: the chosen donut while it qualifies (donutReason null) and there are two
 * rows or more, else the trend or the bars as chartTypeFor decides.
 */
function effectiveChartType(state, rowCount, donutReason, pivoting = false) {
  // a time dimension draws a line over time and offers no switch, so no donut there either
  if (state.chartType === 'donut' && rowCount >= 2 && donutReason === null && canTrend(state)) {
    return 'donut';
  }
  // with a pivot the chart offers bars only
  if (!canTrend(state) || pivoting) {
    return 'bar';
  }
  return rowCount === 1 || state.chartType === 'trend' ? 'trend' : 'bar';
}
/**
 * The SVG path of one ring segment from startShare to startShare + share of the circle (0 at the
 * top, clockwise); a share of the whole circle as two half rings.
 */
function donutArc(startShare, share, outer, inner, centre) {
  if (share >= 0.9999) {
    return `${donutArc(0, 0.5, outer, inner, centre)} ${donutArc(0.5, 0.5, outer, inner, centre)}`;
  }
  const point = (radius, at) => {
    const angle = at * 2 * Math.PI - Math.PI / 2;
    const x = centre + radius * Math.cos(angle);
    const y = centre + radius * Math.sin(angle);
    return `${Math.round(x * 100) / 100} ${Math.round(y * 100) / 100}`;
  };
  const end = startShare + share;
  const large = share > 0.5 ? 1 : 0;
  return `M ${point(outer, startShare)} A ${outer} ${outer} 0 ${large} 1 ${point(outer, end)} ` + `L ${point(inner, end)} A ${inner} ${inner} 0 ${large} 0 ${point(inner, startShare)} Z`;
}
/**
 * Whether the page asks for the exact rest because of the donut (on demand):
 * only while a donut of a cut table is on screen (not in the table view) and nothing runs.
 */
function donutNeedsOthers(page) {
  return page.chartType === 'donut' && page.view !== 'table' && page.cut && page.othersState === 'idle' && !page.loading;
}
/**
 * The page's rest after the server answered: final either way. "No rest" (the server found the
 * table not cut) is an answer too, so the donut never asks again for the same table.
 */
function othersAnswered(answer) {
  return {
    others: answer,
    othersState: 'done'
  };
}
/**
 * Whether the lines of a time dimension need the exploration's every row, which the chart then
 * fetches separately with every day: the table reached its row limit, which is below the largest
 * one; not while comparing (the lines show column totals).
 */
function needsFullTimeRows(state, rowCount, maxRows, comparing, pivoting = false) {
  // a pivot draws bars of the table's rows, lines only over a single time dimension
  return !comparing && !(pivoting && state.dimensions.length > 1) && state.dimensions.some(id => TIME_DIMENSIONS.includes(id)) && rowCount >= state.limit && state.limit < maxRows;
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/trend.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */





function trend_numberOrNull(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}
function timeLabel(time, hourLabels) {
  return /^\d{1,2}$/.test(time) ? hourLabels[Number(time)] || time : time;
}
function scaleOf(series, metric, tickCount) {
  const values = series.flatMap(s => s.points.map(p => p.value)).filter(value => value !== null);
  return niceScale(Math.min(0, ...values), Math.max(0, ...values), tickCount, isInteger(metric));
}
function isOtherPeriod(kind) {
  return kind === 'period' || kind === 'both';
}
/**
 * The trend chart: one line per line of getTrend, in its order. The axis has the
 * days or hours of line 0 (the page's period); point i of every line is that line's i-th day or
 * hour, so a compared period lines up by position: a shorter one ends early, a longer one is cut.
 */
function trendModel(rows, metric, options) {
  const {
    hourLabels,
    tableRows,
    tickCount = 5
  } = options;
  const lines = new Map();
  rows.forEach(row => {
    const line = Number(row.fwde_line);
    lines.set(line, [...(lines.get(line) || []), row]);
  });
  const ordered = [...lines.entries()].sort((a, b) => a[0] - b[0]).map(([, lineRows]) => lineRows);
  const first = ordered[0] || [];
  const categories = first.map(row => timeLabel(String(row.time), hourLabels));
  const series = ordered.map(lineRows => {
    const head = lineRows[0];
    const label = LABEL_COLUMNS.filter(column => head[column] !== undefined && head[column] !== null).map(column => String(head[column])).join(' · ');
    return {
      label,
      dashed: isOtherPeriod(head.fwde_kind),
      comparison: head.fwde_kind !== undefined && head.fwde_kind !== null,
      line: Number(head.fwde_line),
      points: categories.map((category, i) => {
        const row = lineRows[i];
        if (!row) {
          return {
            label: category,
            value: null
          };
        }
        const time = String(row.time);
        return {
          label: category,
          value: trend_numberOrNull(row[metric]),
          date: time !== String(first[i].time) ? timeLabel(time, hourLabels) : undefined,
          until: row.until ? String(row.until) : undefined,
          partial: row.fwde_partial ? true : undefined,
          earlier: row.fwde_earlier ? true : undefined
        };
      })
    };
  });
  const comparing = rows.some(row => row.fwde_kind !== undefined && row.fwde_kind !== null);
  return {
    type: 'line',
    categories,
    series,
    // no lines yet (loading, an error): nothing is omitted
    omittedRows: comparing || !series.length ? 0 : Math.max(0, tableRows - series.length),
    omittedSeries: 0,
    incomplete: false,
    gaps: false,
    scale: scaleOf(series, metric, tickCount)
  };
}
/**
 * The first point counted the new way in an archived trend that has points of both ways, null
 * where the chart has nothing to divide.
 *
 * @param changed the first day counted the new way
 */
function changeAt(rows, changed) {
  if (!changed) {
    return null;
  }
  const points = rows.filter(row => row.fwde_line === rows[0].fwde_line);
  const index = points.findIndex(row => String(row.until || row.time) >= changed);
  return index > 0 ? index : null;
}
/**
 * A table with one time dimension while comparing: one line per comparison column
 * from the table's values, over the table's rows in time order; the total row is left out.
 */
function compareTimeModel(rows, columns, state, metric, options) {
  const {
    weekdayNames,
    hourLabels = [],
    tickCount = 5
  } = options;
  const order = timeOrder(state.dimensions[0], weekdayNames, hourLabels);
  const data = rows.filter(row => !row.fwde_total).sort((a, b) => compareKeys(order(String(a.label)), order(String(b.label))));
  const categories = data.map(row => String(row.label));
  const series = columns.map((column, n) => ({
    label: columnLabel(column),
    dashed: isOtherPeriod(column.kind),
    comparison: true,
    points: data.map(row => ({
      label: String(row.label),
      value: trend_numberOrNull(row[valueKey(metric, n)])
    }))
  }));
  return {
    type: 'line',
    categories,
    series,
    omittedRows: 0,
    omittedSeries: 0,
    incomplete: false,
    gaps: false,
    scale: scaleOf(series, metric, tickCount)
  };
}
/** The trend for one row (bars of one row say nothing) and where chosen, bars otherwise. */
function chartTypeFor(state, rowCount) {
  // never the donut here: the page asks effectiveChartType with the donut's reason
  return effectiveChartType(state, rowCount, 'not-checked');
}
/**
 * The requests of a trend: 0 (the rows) without comparing, else one per comparison column
 * (1 … n), each answered with the own total (line 0) and that column (line 1).
 */
function trendColumns(columns) {
  return columns.length > 1 ? columns.slice(1).map((_, i) => i + 1) : [0];
}
/**
 * The lines with response n merged in: the rows response as it is; for a comparison column its
 * line 1 as line n, and line 0 (the own total) from the first response that brings it.
 */
function mergeTrendLines(lines, response, n) {
  if (n === 0) {
    return response;
  }
  const hasOwn = lines.some(row => Number(row.fwde_line) === 0);
  const own = hasOwn ? [] : response.filter(row => Number(row.fwde_line) === 0);
  const column = response.filter(row => Number(row.fwde_line) === 1).map(row => Object.assign(Object.assign({}, row), {}, {
    fwde_line: n
  }));
  return [...lines, ...own, ...column];
}
/** While comparing, the own line (0) is missing when every comparison request failed. */
function needsOwnLine(lines, columns) {
  return columns.length > 1 && !lines.some(row => Number(row.fwde_line) === 0);
}
/** The lines with the own line (0) of a response added, unless they have it. */
function withOwnLine(lines, response) {
  if (lines.some(row => Number(row.fwde_line) === 0)) {
    return lines;
  }
  return [...response.filter(row => Number(row.fwde_line) === 0), ...lines];
}
/**
 * A trend request still counts while it is the newest and the page still shows the setup it was
 * asked for (another definition or comparison makes it void, so its next requests are not sent).
 */
function trendIsCurrent(request, page) {
  return request.sequence === page.sequence && request.key === page.definition && !page.aborted;
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/ResultChart.vue?vue&type=script&lang=ts










const TOP = 8;
const BAR_HEIGHT = 26;
/** grouped bars while comparing: one bar per comparison column, a gap between the rows */
const GROUP_BAR_HEIGHT = 16;
const GROUP_GAP = 10;
const AXIS_HEIGHT = 26;
/** the height of a label's own line, its text nearer to its own bar than to the one above */
const LABEL_LINE = 24;
const LABEL_MIDDLE = 15;
/** what a label's second line adds */
const MORE_LINE = 17;
/** the free space at the end of such a line: wide letters take more than CHAR_WIDTH */
const LABEL_MARGIN = 8;
/** where the labels and bars start on a narrow chart */
const NARROW_LEFT = 4;
// Matomo's evolution graph: a flat plot, three value ticks, a date label about every 150 pixels
const LINE_HEIGHT = 210;
const LINE_TICKS = 2;
const LINE_LEFT = 64;
const LINE_RIGHT = 16;
const LINE_TOP = 12;
const LINE_BOTTOM = 34;
const VALUE_SPACE = 80;
const CHAR_WIDTH = 7;
/** the labels beside the bars take at most this share of the chart, at least LABEL_MIN pixels */
const LABEL_SHARE = 0.45;
const LABEL_MIN = 60;
/** the most a tooltip takes of a wide chart, as Matomo's own tooltips */
const TOOLTIP_WIDTH = 600;
/** colours of lines and legend (--fwde-series-1 to -10, with dark variants) */
const ResultChartvue_type_script_lang_ts_SERIES_COLOURS = 10;
/* harmony default export */ var ResultChartvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    ActivityIndicator: external_CoreHome_["ActivityIndicator"],
    SegmentedSwitch: SegmentedSwitch
  },
  props: {
    rows: {
      type: Array,
      required: true
    },
    state: {
      type: Object,
      required: true
    },
    catalog: {
      type: Object,
      required: true
    },
    metric: {
      type: String,
      required: true
    },
    actionScope: {
      type: Boolean,
      required: true
    },
    currencySymbol: {
      type: String,
      required: true
    },
    hourLabels: {
      type: Array,
      default: () => []
    },
    periodDays: {
      type: Array,
      default: null
    },
    /** bars or the trend; the page decides (chartTypeFor) */
    chartType: {
      type: String,
      default: 'bar'
    },
    /** the "Bars | Trend" switch: a trend is possible and the table has two rows or more */
    showTypeSwitch: {
      type: Boolean,
      default: false
    },
    trendRows: {
      type: Array,
      default: null
    },
    trendLoading: {
      type: Boolean,
      default: false
    },
    /** an archived result's trend: what its points are, and how many of them the archive lacks */
    trendUnit: {
      type: String,
      default: 'day'
    },
    trendMissing: {
      type: Number,
      default: 0
    },
    /** ... and whether a row is not among those the archive keeps at some of them */
    trendCut: {
      type: Boolean,
      default: false
    },
    /** ... and the first day counted the new way after points counted the earlier way */
    trendChanged: {
      type: String,
      default: null
    },
    /** lines of a line chart (free: 5) */
    maxLines: {
      type: Number,
      default: 5
    },
    /**
     * the row limit of the rows given: the page's own request for every row of a time dimension
     * asks with the largest limit; 0 = the table's
     */
    rowLimit: {
      type: Number,
      default: 0
    },
    /** comparison columns: one line per column (time dimension) or one bar per column and row */
    compareColumns: {
      type: Array,
      default: () => []
    },
    /** why the donut cannot show the chart metric (a lang key), null when it can (donutBlocker) */
    donutReason: {
      type: String,
      default: null
    },
    /** the exact rest of a cut table for the chart metric ("Others"), null when not calculated */
    othersValue: {
      type: Number,
      default: null
    },
    /** lang key: why the donut's "Others" lacks the cut rows (loading, failed); '' when complete */
    othersNote: {
      type: String,
      default: ''
    },
    /** the pivot's values: one bar or line per value, bars only */
    pivotValues: {
      type: Array,
      default: () => []
    }
  },
  emits: ['metric', 'chart-type'],
  data() {
    return {
      width: 800,
      /** the page shows one column (NARROW_PAGE_QUERY), measured with the chart's width */
      narrowPage: false,
      observer: null,
      TOP,
      BAR_HEIGHT,
      GROUP_BAR_HEIGHT,
      MORE_LINE,
      LABEL_MIDDLE,
      LINE_HEIGHT,
      LINE_LEFT,
      LINE_RIGHT,
      LINE_TOP,
      LINE_BOTTOM,
      SERIES_COLOURS: ResultChartvue_type_script_lang_ts_SERIES_COLOURS,
      /** the day (category) under the mouse: its tooltip and dots */
      hoverIndex: null
    };
  },
  mounted() {
    const root = this.$refs.root;
    this.measure(root);
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => this.measure(root));
      this.observer.observe(root);
    }
  },
  beforeUnmount() {
    if (this.observer) {
      this.observer.disconnect();
    }
  },
  computed: {
    model() {
      if (this.chartType === 'trend') {
        const trend = trendModel(this.trendRows || [], this.metric, {
          hourLabels: this.hourLabels,
          tableRows: this.rows.length,
          tickCount: LINE_TICKS
        });
        // comparison line n is column n: named as table and bars name it, not by the server
        const columns = this.compareColumns;
        return columns.length > 1 ? Object.assign(Object.assign({}, trend), {}, {
          series: trend.series.map(series => {
            const column = series.line === undefined ? undefined : columns[series.line];
            return series.comparison && column ? Object.assign(Object.assign({}, series), {}, {
              label: columnLabel(column)
            }) : series;
          })
        }) : trend;
      }
      // about 70 pixels per axis label; the line chart's axis is vertical and always fits five
      return this.rowsModel(this.state.dimensions.some(id => TIME_DIMENSIONS.includes(id)) ? LINE_TICKS : Math.min(5, Math.max(2, Math.floor(this.barPlotWidth / 70))));
    },
    /**
     * the labels of the bars drawn (the top rows only), from a model with any axis: the model's
     * axis reads the plot width, which the labels' width decides
     */
    drawnLabels() {
      return this.chartType === 'trend' ? [] : this.rowsModel(LINE_TICKS).categories;
    },
    /** URL columns whose values all share one host (bars name them by the path) */
    hosts() {
      return sharedHosts(this.rows, this.state.dimensions);
    },
    /** the host the bars leave out of their labels, '' where they keep the whole URLs */
    hostCaption() {
      if (this.chartType === 'donut' || this.model.type !== 'bar') {
        return '';
      }
      const hosts = Object.values(this.hosts);
      return hosts.filter((host, i) => hosts.indexOf(host) === i).join(' · ');
    },
    /** lines of several rows, values or comparison columns: a legend and the line's name */
    showsLegend() {
      if (this.model.type === 'bar') {
        return this.model.series.length > 1;
      }
      return this.state.dimensions.length > 1 || this.pivotValues.length > 0 || this.chartType === 'trend' || this.compareColumns.length > 1;
    },
    /** the height of one row: a single bar, or one bar per comparison column */
    bandHeight() {
      const count = this.model.series.length;
      const bars = count > 1 ? count * GROUP_BAR_HEIGHT + GROUP_GAP : BAR_HEIGHT;
      return bars + this.labelSpace;
    },
    /**
     * a bar chart on a phone or tablet (or narrower than a phone line anywhere), or one of more
     * than three dimensions: each label on its own line above its bar or group of bars (decided
     * without the chart's model, which reads the plot width; line charts ignore it)
     */
    labelsAbove() {
      return this.chartType !== 'trend' && (this.narrowPage || this.width < NARROW_WIDTH || this.state.dimensions.length > 3);
    },
    /** the height of a label above its bars, 0 beside them */
    labelSpace() {
      if (!this.labelsAbove) {
        return 0;
      }
      return this.firstLine ? LABEL_LINE + MORE_LINE : LABEL_LINE;
    },
    /**
     * a label of four or five dimensions that does not fit on its line gets two: how many
     * dimensions stand on the first one, 0 = one line
     */
    firstLine() {
      const count = this.state.dimensions.length;
      return this.labelsAbove && count > 3 ? firstLineDimensions(this.drawnLabels, this.labelChars, count) : 0;
    },
    labelX() {
      return this.labelsAbove ? NARROW_LEFT : this.labelWidth;
    },
    /** where the value axis starts */
    plotLeft() {
      return this.labelsAbove ? NARROW_LEFT : this.labelWidth + 12;
    },
    /** the donut disabled with its reason as tooltip */
    typeSwitch() {
      return this.typeOptions.map(option => ({
        value: option.type,
        label: option.label,
        disabled: option.reason !== null,
        title: option.reason ? Object(external_CoreHome_["translate"])(option.reason) : undefined
      }));
    },
    typeOptions() {
      const options = [{
        type: 'bar',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ChartTypeBars'),
        reason: null
      }];
      if (canTrend(this.state)) {
        options.push({
          type: 'trend',
          label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ChartTypeTrend'),
          // with a pivot the chart offers bars only
          reason: this.pivotValues.length ? 'FeinwerkDataExploration_ReasonNotWithPivot' : null
        });
      }
      options.push({
        type: 'donut',
        label: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ChartTypeDonut'),
        reason: this.donutReason
      });
      return options;
    },
    /** the donut of the chart metric: the largest rows and "Others" */
    donut() {
      return donutModel(this.rows, this.metric, this.othersValue, 9);
    },
    donutLabel() {
      const option = this.metricOptions.find(o => o.id === this.metric);
      const name = Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ChartTypeDonut');
      return option ? `${name}: ${option.name}` : name;
    },
    metricOptions() {
      return this.state.metrics.map(id => {
        const metric = this.catalog.metrics.find(m => m.id === id);
        const name = metric && this.actionScope && metric.nameInActionScope ? metric.nameInActionScope : (metric === null || metric === void 0 ? void 0 : metric.name) || id;
        return {
          id,
          name
        };
      });
    },
    metricName() {
      var _this$metricOptions$f;
      return ((_this$metricOptions$f = this.metricOptions.find(m => m.id === this.metric)) === null || _this$metricOptions$f === void 0 ? void 0 : _this$metricOptions$f.name) || this.metric;
    },
    height() {
      if (this.model.type === 'line') {
        return LINE_HEIGHT;
      }
      return TOP + this.model.categories.length * this.bandHeight + AXIS_HEIGHT;
    },
    /** the width of the labels beside the bars: the longest one drawn, at most LABEL_SHARE */
    labelWidth() {
      const longest = Math.max(0, ...this.drawnLabels.map(label => label.length));
      const wanted = Math.max(LABEL_MIN, longest * CHAR_WIDTH + 8);
      return Math.min(Math.round(this.width * LABEL_SHARE), wanted);
    },
    /** the bars' labels, shortened per dimension alike in every row where they do not fit */
    shownLabels() {
      const {
        categories
      } = this.model;
      if (!this.firstLine) {
        return truncateLabels(categories, this.labelChars, this.state.dimensions.length);
      }
      const lines = categories.map(category => this.labelLine(category, 0));
      return truncateLabels(lines, this.labelChars, this.firstLine);
    },
    /** the second lines of the bars' labels */
    moreLabels() {
      const count = this.state.dimensions.length - this.firstLine;
      const lines = this.model.categories.map(category => this.labelLine(category, 1));
      return truncateLabels(lines, this.labelChars, count);
    },
    labelChars() {
      if (this.labelsAbove) {
        return Math.max(4, Math.floor((this.width - NARROW_LEFT - LABEL_MARGIN) / CHAR_WIDTH));
      }
      return Math.max(4, Math.floor((this.labelWidth - 8) / CHAR_WIDTH));
    },
    barPlotWidth() {
      return Math.max(40, this.width - this.plotLeft - VALUE_SPACE);
    },
    barAreaBottom() {
      return TOP + this.model.categories.length * this.bandHeight;
    },
    /** what the time axis shows: days, the hours of a day, or other values (weekdays) */
    axisKind() {
      const {
        categories
      } = this.model;
      // weeks and months: a label every few of them, in any step
      if (!categories.length || this.longUnit) {
        return 'other';
      }
      if (categories.every(c => /^\d{4}-\d{2}-\d{2}$/.test(c))) {
        return 'day';
      }
      const isHour = c => this.hourLabels.includes(c) || /^\d{1,2}$/.test(c);
      return categories.every(isHour) ? 'hour' : 'other';
    },
    /** the points are weeks or months */
    longUnit() {
      return this.chartType === 'trend' && this.trendUnit !== 'day';
    },
    /** the one day whose hours the axis shows, '' otherwise */
    hoursOfDay() {
      const days = this.periodDays || [];
      return this.axisKind === 'hour' && days.length === 1 ? days[0] : '';
    },
    /** under the axis: whose hours it shows, or that a point is a week or a month */
    axisTitle() {
      if (this.longUnit) {
        const isDrawn = this.model.series.some(line => line.points.some(p => p.value !== null));
        const isWeek = this.trendUnit === 'week';
        const title = isDrawn ? Object(external_CoreHome_["translate"])(isWeek ? 'FeinwerkDataExploration_TrendWeeks' : 'FeinwerkDataExploration_TrendMonths') : '';
        // what a dotted line means, where the chart draws one
        return this.paths.some(path => path.partial !== '') ? `${title} ${Object(external_CoreHome_["translate"])(isWeek ? 'FeinwerkDataExploration_TrendPartialWeek' : 'FeinwerkDataExploration_TrendPartialMonth')}` : title;
      }
      return this.hoursOfDay ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_TrendHours', this.dayLabel(this.hoursOfDay, true)) : '';
    },
    /** each line's ways, the one to a week or month that is not complete apart */
    paths() {
      return this.model.series.map(series => linePaths(series.points, this.lineX, this.lineY));
    },
    /** the line before the first point counted the new way, and its date */
    change() {
      const index = this.chartType === 'trend' ? changeAt(this.trendRows || [], this.trendChanged) : null;
      return index === null ? null : {
        index,
        x: (this.lineX(index - 1) + this.lineX(index)) / 2,
        date: formatTrendPoint(this.trendChanged || '', 'week', external_CoreHome_["Matomo"].language)
      };
    },
    /** how the earlier points are counted, and that a row without a line has no figures there */
    earlierNotes() {
      const hasValue = index => this.model.series.some(line => !!line.points[index] && line.points[index].value !== null);
      const earlier = this.model.categories.map((_day, index) => index).filter(index => this.isEarlier(index) && hasValue(index));
      if (!earlier.length) {
        return [];
      }
      const notCounted = this.model.series.some(line => line.points.some(point => point.value !== null) && earlier.every(index => !line.points[index] || line.points[index].value === null));
      // a day that could not be calculated again can stand between two that were
      const {
        change
      } = this;
      const isBefore = !!change && !this.model.series.some(line => line.points.slice(0, change.index).some((point, index) => point.value !== null && !this.isEarlier(index)));
      // every point counted so: the note above the result says it already
      const isAll = this.model.series.every(line => line.points.every((point, index) => point.value === null || this.isEarlier(index)));
      return [...(change && isBefore ? [Object(external_CoreHome_["translate"])('FeinwerkDataExploration_TrendEarlierBefore', change.date)] : []), ...(change && isBefore || isAll ? [] : [Object(external_CoreHome_["translate"])('FeinwerkDataExploration_TrendEarlierNote')]), ...(notCounted ? [Object(external_CoreHome_["translate"])('FeinwerkDataExploration_TrendEarlierRows')] : [])];
    },
    tooltipTitle() {
      const index = this.hoverIndex === null ? 0 : this.hoverIndex;
      const category = this.model.categories[index] || '';
      const row = (this.trendRows || [])[index];
      const span = this.spanText(category, String((row === null || row === void 0 ? void 0 : row.until) || category));
      const text = span || (this.longUnit || this.axisKind !== 'hour' ? this.dayLabel(category, true) : '');
      if (text !== '') {
        // the lines of one archived trend share their points, so each note holds for all of them
        const notes = [...(this.isPartial(0, index) ? [Object(external_CoreHome_["translate"])('General_IncompletePeriod')] : []), ...(this.isEarlier(index) ? [Object(external_CoreHome_["translate"])('FeinwerkDataExploration_TrendEarlierWay')] : [])];
        return notes.length ? `${text} (${notes.join(', ')})` : text;
      }
      const hour = formatHour(category);
      return this.hoursOfDay ? `${this.dayLabel(this.hoursOfDay, true)}, ${hour}` : hour;
    },
    /** which days (hours, values) the axis labels: readable steps that fit, months over a year */
    axis() {
      const {
        categories
      } = this.model;
      // about 6.5 pixels per character at 11 pixels, and a gap
      const room = labels => Math.max(0, ...labels.map(l => l.length)) * 6.5 + 16;
      const isMonths = this.longUnit && this.trendUnit === 'month';
      const kind = isMonths ? 'month' : this.axisKind;
      return axisTicks(categories, this.width - LINE_LEFT - LINE_RIGHT, room(categories.map(category => this.categoryLabel(category))), kind === 'day' || isMonths ? room(categories.map(c => this.monthLabel(c))) : 0, kind);
    },
    /** an archived result's trend without any value yet (a lang key), '' otherwise */
    noPointArchived() {
      const {
        series
      } = this.model;
      if (this.chartType !== 'trend' || this.trendMissing === 0 || !series.length || series.some(line => line.points.some(point => point.value !== null))) {
        return '';
      }
      return {
        day: 'FeinwerkDataExploration_TrendNoneDays',
        week: 'FeinwerkDataExploration_TrendNoneWeeks',
        month: 'FeinwerkDataExploration_TrendNoneMonths'
      }[this.trendUnit];
    },
    note() {
      if (this.noPointArchived) {
        return '';
      }
      if (this.chartType === 'donut') {
        return this.othersNote ? Object(external_CoreHome_["translate"])(this.othersNote) : '';
      }
      if (this.chartType === 'trend') {
        const notes = [];
        if (this.model.omittedRows > 0) {
          notes.push(Object(external_CoreHome_["translate"])('FeinwerkDataExploration_TrendFirstRows', String(this.model.series.length), String(this.rows.length)));
        }
        if (this.trendMissing > 0 && this.model.categories.length > 0) {
          notes.push(Object(external_CoreHome_["translate"])({
            day: 'FeinwerkDataExploration_TrendMissingDays',
            week: 'FeinwerkDataExploration_TrendMissingWeeks',
            month: 'FeinwerkDataExploration_TrendMissingMonths'
          }[this.trendUnit], String(this.trendMissing), String(this.model.categories.length)));
        }
        if (this.trendCut && this.model.categories.length > 0) {
          notes.push(Object(external_CoreHome_["translate"])('FeinwerkDataExploration_TrendCutRows'));
        }
        notes.push(...this.earlierNotes);
        return notes.join(' ');
      }
      if (this.model.incomplete) {
        return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ChartIncomplete');
      }
      if (this.model.gaps) {
        return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ChartGaps');
      }
      if (this.model.omittedRows > 0) {
        return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ChartOmittedRows', String(this.model.categories.length));
      }
      if (this.model.omittedSeries > 0) {
        const dimension = this.catalog.dimensions.find(d => d.id === this.state.dimensions[1]);
        return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ChartOmittedSeries', String(this.model.series.length), (dimension === null || dimension === void 0 ? void 0 : dimension.name) || '');
      }
      return '';
    },
    ariaLabel() {
      return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ChartLabel', this.metricName, String(this.model.categories.length));
    },
    /** the width of the hover area of one day */
    hoverWidth() {
      const count = this.model.categories.length;
      const plotWidth = this.width - LINE_LEFT - LINE_RIGHT;
      return count < 2 ? plotWidth : plotWidth / (count - 1);
    },
    /** the hovered day's value of every line that has one, as Matomo's tooltip lists them */
    tooltipRows() {
      const index = this.hoverIndex;
      if (index === null) {
        return [];
      }
      return this.model.series.flatMap((series, seriesIndex) => {
        const point = series.points[index];
        if (!point || point.value === null) {
          return [];
        }
        // the title says it of the page's own week or month, not of a compared one of other days
        const isNamed = this.isPartial(seriesIndex, index) && (!!point.date || !this.isPartial(0, index));
        const notes = [...(point.date ? [this.pointDate(point.date, point.until)] : []), ...(isNamed ? [Object(external_CoreHome_["translate"])('General_IncompletePeriod')] : [])];
        return [{
          key: `${seriesIndex}`,
          label: notes.length ? `${series.label} (${notes.join(', ')})` : series.label,
          value: this.format(point.value),
          classes: this.seriesClasses(seriesIndex, series),
          colourName: this.seriesColourName(seriesIndex, series)
        }];
      });
    },
    /**
     * next to the hovered day, on its left in the right half of the chart; no wider than the room
     * there (a week's two days and long names wrap on a phone)
     */
    tooltipStyle() {
      const index = this.hoverIndex === null ? 0 : this.hoverIndex;
      const x = this.lineX(index);
      const top = `${LINE_TOP}px`;
      const onLeft = x > this.width / 2;
      const room = Math.floor((onLeft ? x : this.width - x) - 12);
      const maxWidth = `${Math.min(TOOLTIP_WIDTH, room)}px`;
      return onLeft ? {
        right: `${Math.ceil(this.width - x + 12)}px`,
        top,
        left: 'auto',
        maxWidth
      } : {
        left: `${Math.ceil(x + 12)}px`,
        top,
        maxWidth
      };
    },
    formatters() {
      return {
        number: v => external_CoreHome_["NumberFormatter"].formatNumber(v, 2, 0),
        percent: v => external_CoreHome_["NumberFormatter"].formatPercent(v, 2, 0),
        currency: v => external_CoreHome_["NumberFormatter"].formatCurrency(v, this.currencySymbol, 2, 2),
        duration: v => formatDuration(v)
      };
    }
  },
  methods: {
    /** a slice's colour: the series in turn, all other rows a neutral grey (no row of its own) */
    sliceColour(slice, index) {
      return slice.others ? 'fwde-chart__rest' : `fwde-chart__series-${index % ResultChartvue_type_script_lang_ts_SERIES_COLOURS + 1}`;
    },
    translate: external_CoreHome_["translate"],
    /** the chart's model of the rows with an axis of tickCount values (bars, or lines over time) */
    rowsModel(tickCount) {
      const weekdays = [1, 2, 3, 4, 5, 6, 7].map(day => Object(external_CoreHome_["translate"])(`Intl_Day_Long_StandAlone_${day}`));
      const options = {
        weekdayNames: weekdays,
        hourLabels: this.hourLabels,
        periodDays: this.periodDays,
        complete: this.rows.length < (this.rowLimit || this.state.limit),
        tickCount,
        maxSeries: this.maxLines,
        pivotValues: this.pivotValues,
        metricName: this.metricName,
        hosts: this.hosts
      };
      if (this.compareColumns.length > 1) {
        const {
          dimensions
        } = this.state;
        if (TIME_DIMENSIONS.includes(dimensions[0]) && dimensions.length === 1) {
          return compareTimeModel(this.rows, this.compareColumns, this.state, this.metric, options);
        }
        if (!dimensions.some(id => TIME_DIMENSIONS.includes(id))) {
          return compareBarModel(this.rows, this.compareColumns, this.metric, {
            maxBars: 10,
            tickCount,
            hosts: this.hosts
          });
        }
      }
      return chartModel(this.rows, this.state, this.metric, options);
    },
    measure(root) {
      const width = Math.round(root.clientWidth);
      if (width > 0 && width !== this.width) {
        this.width = width;
      }
      // the chart's width changes when the page crosses its breakpoint, so this follows it too
      this.narrowPage = typeof window.matchMedia === 'function' && window.matchMedia(NARROW_PAGE_QUERY).matches;
    },
    onMetric(event) {
      this.$emit('metric', event.target.value);
    },
    donutPath(index) {
      const before = this.donut.slices.slice(0, index).reduce((sum, slice) => sum + slice.share, 0);
      return donutArc(before, this.donut.slices[index].share, 90, 56, 100);
    },
    titleText: titleText,
    sliceName(slice) {
      return slice.others ? Object(external_CoreHome_["translate"])(slice.label) : slice.label;
    },
    sharePercent(share) {
      return external_CoreHome_["NumberFormatter"].formatPercent(Math.round(share * 1000) / 10);
    },
    sliceTitle(slice) {
      const share = this.sharePercent(slice.share);
      return `${this.sliceName(slice)}: ${this.format(slice.value)} (${share})`;
    },
    format(value) {
      return value === null ? '' : formatMetric(this.metric, value, this.formatters);
    },
    formatTick(value) {
      return formatMetric(this.metric, value, this.formatters);
    },
    isPartial(series, index) {
      var _this$model$series$se;
      return !!((_this$model$series$se = this.model.series[series]) !== null && _this$model$series$se !== void 0 && (_this$model$series$se = _this$model$series$se.points[index]) !== null && _this$model$series$se !== void 0 && _this$model$series$se.partial);
    },
    /** any line's point: one without a value there does not say how it was counted */
    isEarlier(index) {
      return this.model.series.some(series => {
        var _series$points$index;
        return !!((_series$points$index = series.points[index]) !== null && _series$points$index !== void 0 && _series$points$index.earlier);
      });
    },
    /** a week or month in full, '' where a point is a day or an hour */
    spanText(first, last) {
      const span = this.longUnit ? trendPointSpan(first, last, this.trendUnit, external_CoreHome_["Matomo"].language) : null;
      return Array.isArray(span) ? Object(external_CoreHome_["translate"])('General_DateRangeFromTo', span[0], span[1]) : span || '';
    },
    /** a compared line's own day, or the days of its week or month, at a point */
    pointDate(date, until = date) {
      return this.spanText(date, until) || (this.longUnit ? formatTrendPoint(date, 'week', external_CoreHome_["Matomo"].language) : this.dayLabel(date));
    },
    dayLabel(value, full = false) {
      return formatDay(value, external_CoreHome_["Matomo"].language, full);
    },
    /** a label of the time axis: a short day, an hour as a time of day, or the value */
    axisLabel(category) {
      return this.axis.months ? this.monthLabel(category) : this.categoryLabel(category);
    },
    monthLabel(category) {
      return formatTrendPoint(category, 'month', external_CoreHome_["Matomo"].language);
    },
    categoryLabel(category) {
      if (this.longUnit) {
        return formatTrendPoint(category, this.trendUnit, external_CoreHome_["Matomo"].language);
      }
      return this.axisKind === 'hour' ? formatHour(category) : truncateLabel(this.dayLabel(category), 16);
    },
    axisLabelPlace: axisLabelPlace,
    /** a dot on the hovered day, and on points without a line (no neighbour) */
    showsDot(points, index) {
      return points[index].value !== null && (index === this.hoverIndex || this.isolated(points, index));
    },
    /** a point without a neighbour has no line: it keeps its dot */
    isolated(points, index) {
      const before = index > 0 ? points[index - 1].value : null;
      const after = index < points.length - 1 ? points[index + 1].value : null;
      return points[index].value !== null && before === null && after === null;
    },
    /** colours: the plugin's series (Matomo's palette), or Matomo's colours of a comparison */
    seriesClasses(seriesIndex, series) {
      const colour = this.colourIndex(seriesIndex, series) % ResultChartvue_type_script_lang_ts_SERIES_COLOURS + 1;
      const classes = ['fwde-chart__series', `fwde-chart__series-${colour}`];
      return series.comparison ? [...classes, 'comparison-series-color'] : classes;
    },
    seriesColourName(seriesIndex, series) {
      return series.comparison ? external_CoreHome_["ComparisonsStoreInstance"].getSeriesColorName(this.colourIndex(seriesIndex, series), 0) : undefined;
    },
    /** a comparison line keeps its column's colour, also when a line before it is missing */
    colourIndex(seriesIndex, series) {
      return series.comparison && series.line !== undefined ? series.line : seriesIndex;
    },
    /** keyboard: the tooltip starts at the first day */
    onFocus() {
      if (this.model.type === 'line' && this.hoverIndex === null && this.model.categories.length) {
        this.hoverIndex = 0;
      }
    },
    /** keyboard: the arrow keys move the tooltip from day to day, Escape closes it */
    onKey(event) {
      if (this.model.type !== 'line' || this.hoverIndex === null) {
        return;
      }
      const last = this.model.categories.length - 1;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        const step = event.key === 'ArrowRight' ? 1 : -1;
        this.hoverIndex = Math.min(last, Math.max(0, this.hoverIndex + step));
        event.preventDefault();
      } else if (event.key === 'Escape') {
        this.hoverIndex = null;
      }
    },
    hoverX(index) {
      return Math.max(LINE_LEFT, this.lineX(index) - this.hoverWidth / 2);
    },
    barX(value) {
      const {
        min,
        max
      } = this.model.scale;
      return this.plotLeft + (value - min) / (max - min) * this.barPlotWidth;
    },
    barY(index) {
      return TOP + index * this.bandHeight;
    },
    /** the first or the second line (0, 1) of a label of two lines */
    labelLine(label, line) {
      const parts = label.split(LABEL_JOIN);
      return (line ? parts.slice(this.firstLine) : parts.slice(0, this.firstLine)).join(LABEL_JOIN);
    },
    /** the top of a row's bars, below its label on a narrow chart */
    barTop(index) {
      return this.barY(index) + this.labelSpace;
    },
    /** the top of a comparison column's bar in its row */
    groupBarY(index, seriesIndex) {
      return this.barTop(index) + GROUP_GAP / 2 + seriesIndex * GROUP_BAR_HEIGHT;
    },
    /** a grouped bar's tooltip: column, row, value, and a compared period's change */
    groupTitle(series, point) {
      const value = point.value === null ? '' : this.format(point.value);
      let title = `${series.label} · ${point.label}: ${value}`;
      if (point.change !== undefined && point.change !== null) {
        const change = external_CoreHome_["NumberFormatter"].formatPercent(point.change, 1, 0);
        title += ` (${point.change > 0 ? `+${change}` : change})`;
      }
      return title;
    },
    lineX(index) {
      const plotWidth = this.width - LINE_LEFT - LINE_RIGHT;
      const count = this.model.categories.length;
      return count < 2 ? LINE_LEFT + plotWidth / 2 : LINE_LEFT + index * plotWidth / (count - 1);
    },
    lineY(value) {
      const {
        min,
        max
      } = this.model.scale;
      const plotHeight = LINE_HEIGHT - LINE_TOP - LINE_BOTTOM;
      return LINE_TOP + (max - value) / (max - min) * plotHeight;
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ResultChart.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ResultChart.vue



ResultChartvue_type_script_lang_ts.render = ResultChartvue_type_template_id_44a94558_render

/* harmony default export */ var ResultChart = (ResultChartvue_type_script_lang_ts);
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/totals.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */



/** how long the server keeps a result while its period changes; then a total is asked again */
const TOTAL_FRESH_MS = 300000;
/**
 * The total of a table from its own rows: only where every row is there (nothing cut) and every
 * metric is a whole number that adds up over them; null where the server has to count (rates,
 * averages, distinct counts, a visit in several rows, money: its rows are rounded one by one). The
 * only row of a table is its total whatever the metrics.
 */
function totalFromRows(rows, state, catalog, cut) {
  if (cut) {
    return null;
  }
  const own = rows.filter(row => !row.fwde_total);
  if (own.length === 1) {
    return Object.fromEntries([...state.metrics, 'fwde_visits'].filter(name => own[0][name] !== undefined).map(name => [name, own[0][name]]));
  }
  const adds = metric => {
    var _metricMeta;
    return ((_metricMeta = metricMeta(metric)) === null || _metricMeta === void 0 ? void 0 : _metricMeta.aggregation) === 'sum' && isInteger(metric) && metricAddsUp(state, catalog, metric);
  };
  return state.metrics.every(adds) ? Object.fromEntries(state.metrics.map(metric => [metric, own.reduce((so, row) => so + (Number(row[metric]) || 0), 0)])) : null;
}
/** What a total depends on: the setup without sorting, row limit and pivot, period and segment. */
function totalKey(state, url) {
  const {
    dimensions,
    metrics,
    filterGroups
  } = toDefinition(state, true);
  return JSON.stringify([dimensions, metrics, filterGroups, url.period, url.date, url.segment || '']);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/requestGuard.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/**
 * Tells whether an answer belongs to the latest request, so an older answer never replaces a newer
 * table.
 */
function createRequestGuard() {
  let latest = 0;
  return {
    start: () => {
      latest += 1;
      return latest;
    },
    isLatest: id => id === latest
  };
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/runQueue.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/**
 * At most one exploration of the page runs at a time. Aborting a request in the browser does not
 * stop its query on the server, so a new request next to it would only take another of the
 * instance's slots ("other explorations are running"); the newest change runs when it ends.
 */
function createRunQueue() {
  let running = false;
  let pending = false;
  return {
    request: () => {
      if (running) {
        pending = true;
        return false;
      }
      running = true;
      return true;
    },
    finish: () => {
      if (pending) {
        pending = false;
        return true;
      }
      running = false;
      return false;
    },
    isPending: () => pending
  };
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/ExplorationPage.vue?vue&type=script&lang=ts
























































const VISITS = 'nb_visits';
/** no metric left out: one array for every render */
const NONE_LEFT_OUT = [];
const HASH_KEYS = STATE_HASH_KEYS.concat([
// Matomo's comparison of segments and periods
'compareSegments', 'comparePeriods', 'compareDates',
// the archived result shown for a period the page can calculate too
'fwdeArchived']);
/* harmony default export */ var ExplorationPagevue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  inheritAttrs: false,
  components: {
    ActivityIndicator: external_CoreHome_["ActivityIndicator"],
    Alert: external_CoreHome_["Alert"],
    NoteText: NoteText,
    RawCoverageWarning: RawCoverageWarning,
    RowLimit: RowLimit,
    DimensionPicker: DimensionPicker,
    CompareSetup: CompareSetup,
    ExampleQuestions: ExampleQuestions,
    MetricPicker: MetricPicker,
    FilterPanel: FilterPanel,
    ResultTable: ResultTable,
    PivotTable: PivotTable,
    PivotPicker: PivotPicker,
    CompareTable: CompareTable,
    ResultChart: ResultChart,
    ExplorationToolbar: ExplorationToolbar,
    SavedPicker: SavedPicker,
    SaveDialog: SaveDialog,
    FailedColumns: FailedColumns,
    FeedbackBar: FeedbackBar,
    PromoLine: PromoLine,
    PremiumBanner: PremiumBanner
  },
  props: {
    idSite: {
      type: Number,
      required: true
    },
    maxRows: {
      type: Number,
      required: true
    },
    defaultRows: {
      type: Number,
      required: true
    },
    /** at least write access to the site: may share saved explorations */
    canShare: {
      type: Boolean,
      default: false
    },
    canCopy: {
      type: Boolean,
      default: false
    },
    /** Matomo's sections a saved exploration can show in as a report */
    menuSections: {
      type: Array,
      default: () => []
    },
    archiveHistoryFrom: {
      type: String,
      default: null
    },
    /**
     * whether archiving for the website's pre-processed segments is offered and the user may
     * choose it (Archive/SegmentChoice::offeredTo); the segments are asked when the page opens
     */
    segmentChoice: {
      type: Object,
      default: null
    },
    /** Matomo's visits log takes a row's segment beside the page's */
    visitsLogTakesRow: {
      type: Boolean,
      default: false
    },
    promo: {
      type: Object,
      default: null
    },
    /** the premium banner below the result (PremiumPromo); null: none, the tip line may show */
    premium: {
      type: Object,
      default: null
    },
    feedback: {
      type: Object,
      default: () => ({
        enabled: false,
        supportUrl: '',
        version: ''
      })
    },
    currencySymbol: {
      type: String,
      default: ''
    },
    hourLabels: {
      type: Array,
      default: () => []
    },
    /** columns per metric when comparing, the own one included (4 by default) */
    maxCompareColumns: {
      type: Number,
      default: 4
    },
    /** lines of a line chart (free: 5) */
    maxTrendLines: {
      type: Number,
      default: 5
    },
    /** this Matomo can have fast data: the page asks whether the website has it */
    fastData: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      saved: [],
      savedLoaded: false,
      savedListLoad: null,
      saveBusy: false,
      saveError: '',
      catalog: null,
      state: null,
      rows: null,
      archived: null,
      archivedId: 0,
      slowArchive: null,
      loading: false,
      error: '',
      loadError: '',
      filtersOpen: false,
      /** narrow screens only: whether the setup shows above the result */
      // open again when Matomo drew the page anew for a comparison chosen in the setup
      setupOpen: comesBackOpen(external_CoreHome_["MatomoUrl"].hashParsed.value),
      setupFolded: setupFolded(browserStorage(), matchesMedia(MID_PAGE_QUERY)),
      setupAutoFolded: false,
      stopWatching: () => undefined,
      placingArchived: false,
      rerunFor: 0,
      lastDefinition: '',
      periodVisits: null,
      fastInfo: null,
      elapsedMs: null,
      suggestedPeriod: null,
      liveHasPeriod: null,
      runTimer: 0,
      abortController: null,
      guard: createRequestGuard(),
      others: null,
      othersState: 'idle',
      othersGuard: createRequestGuard(),
      total: null,
      totalState: 'idle',
      totalFor: '',
      totalRows: null,
      totalAbort: null,
      totalAsk: '',
      totalBy: 'page',
      wanted: '',
      totalUntil: 0,
      queue: createRunQueue(),
      unmounted: false,
      failed: [],
      /** the compared columns "Try again" was chosen for: the one being asked for, then the next */
      retries: [],
      retrying: null,
      columnsOnly: false,
      trendRows: null,
      trendLoading: false,
      trendUnit: 'day',
      trendMissing: 0,
      trendCut: false,
      trendChanged: null,
      trendError: '',
      trendErrors: {},
      trendKey: '',
      trendSequence: 0,
      trendAbort: null,
      fullRows: null,
      fullRowsKey: '',
      fullRowsAbort: null,
      source: '',
      asOf: '',
      totalAsOf: '',
      coverage: {},
      coverageLoader: null,
      reportChecks: {},
      missedArchive: null,
      calculatedWindow: '',
      savePanelSegments: null
    };
  },
  created() {
    // the browser's width crosses into or out of the widths where the setup starts folded
    this.stopWatching = watchMedia(MID_PAGE_QUERY, squeezed => {
      if (!this.archived) {
        this.setupFolded = setupFolded(browserStorage(), squeezed);
      }
    });
    this.savedListLoad = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["markRaw"])(this.loadSavedList(true));
    this.loadSegmentChoice();
    // a link that names only a saved exploration ("Open in exploration") opens its setup first, so
    // the default setup never runs before it
    const savedFirst = linkNamesOnlySaved(external_CoreHome_["MatomoUrl"].hashParsed.value) ? this.savedListLoad : null;
    Promise.all([loadCatalog(), savedFirst]).then(([catalog]) => {
      if (this.unmounted) {
        return;
      }
      this.catalog = catalog;
      this.readState();
      this.focusAfterSaved();
    }).catch(e => {
      this.loadError = errorText(e);
    });
    // warnings only: without them the page works as before
    this.coverageLoader = createCoverageLoader(loadRawCoverage, results => {
      this.coverage = results;
    });
    this.coverageLoader.update(this.coverageRequestList);
    if (this.fastData) {
      loadFastData().then(fast => {
        this.fastInfo = fast;
      }).catch(() => undefined);
    }
    loadPeriodVisits().then(periodVisits => {
      this.periodVisits = periodVisits;
      this.offerSmallerPeriod(false);
      this.offerAfterRefusal(this.error);
    }).catch(() => {
      this.offerSmallerPeriod(true);
    });
  },
  beforeUnmount() {
    this.unmounted = true;
    this.stopWatching();
    window.clearTimeout(this.runTimer);
    if (this.abortController) {
      this.abortController.abort();
    }
    if (this.trendAbort) {
      this.trendAbort.abort();
    }
    if (this.fullRowsAbort) {
      this.fullRowsAbort.abort();
    }
    this.dropTotal();
    if (this.coverageLoader) {
      this.coverageLoader.stop();
    }
  },
  computed: {
    /** how much the setup offers: more while the website's fast data can be asked */
    offered() {
      return Object.assign(Object.assign({}, setupLimits(this.fastInfo)), {}, {
        unsure: this.fastData && !this.fastInfo
      });
    },
    /** "n of 10" chosen metrics */
    metricsCount() {
      const chosen = this.state ? this.state.metrics.length : 0;
      return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_MetricsCount', String(chosen), String(this.offered.metrics));
    },
    /** the table was cut: the row limit is reached or a number filter removed rows */
    tableCut() {
      // an archived result has no rest to calculate (the page's own run is refused for the period)
      if (!this.state || !this.rows || this.archived) {
        return false;
      }
      const shown = this.rows.filter(row => !row.fwde_total).length;
      return shown >= this.state.limit || this.state.filters.some(filter => NUMBER_OPERATORS.includes(filter.operator));
    },
    hashState() {
      const hash = external_CoreHome_["MatomoUrl"].hashParsed.value;
      return HASH_KEYS.map(key => {
        var _hash$key;
        return String((_hash$key = hash[key]) !== null && _hash$key !== void 0 ? _hash$key : '');
      }).join('|');
    },
    /** Matomo's comparison controls: the table's columns (the own one first) */
    comparison() {
      return comparisonColumns(this.segmentComparisons, this.periodComparisons, this.maxCompareColumns, Object(external_CoreHome_["translate"])('General_Unknown'));
    },
    segmentComparisons() {
      return external_CoreHome_["ComparisonsStoreInstance"].getSegmentComparisons();
    },
    periodComparisons() {
      return external_CoreHome_["ComparisonsStoreInstance"].getPeriodComparisons();
    },
    comparing() {
      return isComparing(this.comparison.columns);
    },
    /** a pivot applies: chosen and Matomo does not compare */
    pivoting() {
      return !!this.state && !!this.state.pivot && !this.comparing;
    },
    /** unique visitors without their daily sum: the save panel offers it (archived reports) */
    dailySumOffer() {
      const {
        catalog,
        state
      } = this;
      if (!catalog || !state || needsFastData(state)) {
        return null;
      }
      return dailySumOffer(state.metrics, catalog.metrics, {
        actionScope: this.actionScope,
        reasons: metricReasons(state, catalog, this.offered.metrics),
        maxMetrics: this.offered.metrics
      });
    },
    /** whether Matomo would archive the setup once it is saved */
    archivableSetup() {
      return !this.state || archivable(this.state);
    },
    /** the exploration's metrics with the names the table shows: a KPI card picks one of them */
    saveMetrics() {
      const {
        catalog,
        state
      } = this;
      if (!catalog || !state) {
        return [];
      }
      return state.metrics.map(id => ({
        id,
        name: this.nameOf(id)
      }));
    },
    /** the pivot's values of the result, for the chart */
    pivotValues() {
      return this.pivoting && this.rows ? parsePivotResult(this.rows).values : [];
    },
    /** the columns the limit leaves out, the first three by name */
    compareLimitText() {
      const {
        leftOut
      } = this.comparison;
      const names = leftOut.slice(0, 3).join('; ');
      return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_CompareLimit', String(this.maxCompareColumns), leftOut.length > 3 ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_FilterCodesMore', names, leftOut.length - 3) : names);
    },
    /** the rows without the total row */
    ownRows() {
      return this.rows ? this.rows.filter(row => !row.fwde_total) : null;
    },
    actionScope() {
      const {
        catalog,
        state
      } = this;
      if (!catalog || !state) {
        return false;
      }
      return catalog.dimensions.some(d => state.dimensions.includes(d.id) && d.scope === 'action') || catalog.metrics.some(m => state.metrics.includes(m.id) && m.scope === 'action');
    },
    /** an empty result says what to do: with filters set, edit them */
    empty() {
      return emptyState(this.state ? this.state.filters.length : 0);
    },
    /** period and segment of the result; none while comparing */
    chips() {
      return viewChips(this.segmentComparisons, this.periodComparisons, Object(external_CoreHome_["translate"])('General_Unknown'));
    },
    /** "2 filters" in the result header, for narrow screens where the setup starts closed */
    filterChip() {
      if (!this.state || !this.catalog) {
        return null;
      }
      return filterChip(this.state, this.catalog, this.actionScope, external_CoreHome_["translate"], external_CoreHome_["Matomo"].language);
    },
    /** the applied filters for the left column (with filter groups) */
    filterLines() {
      if (!this.state || !this.catalog) {
        return [];
      }
      return filterSummaryLines(this.state, this.catalog, this.actionScope, external_CoreHome_["translate"], external_CoreHome_["Matomo"].language);
    },
    view() {
      const rowCount = this.ownRows ? this.ownRows.length : 0;
      return this.state ? effectiveView(this.state, rowCount) : 'table';
    },
    canChart() {
      return this.state ? canChart(this.ownRows ? this.ownRows.length : 0, this.state) : false;
    },
    chartType() {
      return this.state ? effectiveChartType(this.state, this.ownRows ? this.ownRows.length : 0, this.donutReason, this.pivoting) : 'bar';
    },
    /**
     * "Bars | Trend | Donut": two rows or more where a trend is possible; with a time dimension the
     * chart is already a line over time (one row: its trend)
     */
    showTypeSwitch() {
      return !!this.state && canTrend(this.state) && !!this.ownRows && this.ownRows.length >= 2;
    },
    /** why the donut cannot show the chart metric (a lang key), null when it can */
    donutReason() {
      // its rest ("Others") would run on the raw data
      if (this.archived) {
        return 'FeinwerkDataExploration_DonutNotFromArchive';
      }
      return this.state && this.catalog ? donutBlocker(this.state, this.catalog, this.chartMetric, this.comparing, this.tableCut) : 'FeinwerkDataExploration_DonutNeedsCount';
    },
    /** the donut of a cut table needs the exact rest: asked automatically while the donut shows */
    donutNeedsOthers() {
      return donutNeedsOthers({
        chartType: this.chartType,
        view: this.view,
        cut: this.tableCut,
        othersState: this.othersState,
        loading: this.loading
      });
    },
    /** the exact rest of the chart metric for the donut, null until calculated */
    donutOthers() {
      if (!this.tableCut || !this.others || this.othersState !== 'done') {
        return null;
      }
      const value = this.others[this.chartMetric];
      return typeof value === 'number' ? value : null;
    },
    /** why the donut's "Others" lacks the cut rows, '' when it is complete */
    donutOthersNote() {
      if (!this.tableCut || this.othersState === 'done') {
        return '';
      }
      return this.othersState === 'failed' ? 'FeinwerkDataExploration_OthersFailed' : 'FeinwerkDataExploration_DonutRestLoading';
    },
    /**
     * the plain table has a total row; a comparison and a pivot bring their own, and an archived
     * result has none (its lists are cut per day, so its total would not be exact)
     */
    showsTotal() {
      return !this.comparing && !this.pivoting && !this.archived && !this.error && !!this.rows && this.rows.length > 0 && this.view !== 'chart';
    },
    /** the setup whose total the table needs ('' none): once the table is there */
    totalRequestKey() {
      return this.state && this.showsTotal && !this.loading ? totalKey(this.state, external_CoreHome_["MatomoUrl"].parsed.value) : '';
    },
    /** the chart's own question is open: its trend, its full rows or the donut's rest */
    chartAsks() {
      return this.showsTrend && this.trendLoading || this.othersState === 'loading' || this.fullRowsRequestKey !== '' && this.fullRowsRequestKey === this.fullRowsKey && !this.fullRows;
    },
    /**
     * the total is asked last, after the table and the chart: the server answers only a few
     * explorations at once, for all its users
     */
    totalTurn() {
      return this.totalAsk !== '' && this.totalRequestKey !== '' && !this.chartAsks;
    },
    showsTrend() {
      return !this.error && !!this.ownRows && this.ownRows.length > 0 && this.view !== 'table' && this.chartType === 'trend';
    },
    /** the comparison columns for the chart: lines of a time dimension, grouped bars otherwise */
    chartCompareColumns() {
      return this.comparing ? this.comparison.columns : [];
    },
    /** the hint above a compared chart; none for grouped bars (they show every column) */
    compareHint() {
      const {
        state,
        chartType,
        chartCompareColumns
      } = this;
      return state ? compareChartHint(state, chartType, chartCompareColumns.length) : '';
    },
    /** the setup the visible trend needs, '' while none is visible or the table still loads */
    trendRequestKey() {
      return this.showsTrend && !this.loading ? this.lastDefinition : '';
    },
    /**
     * what the trend lacks and why, each reason once and only when nothing is asked for any more;
     * a column that failed in the table too is named by the table's box, and its line is asked for
     * again together with it
     */
    trendFailures() {
      if (this.loading || this.trendLoading) {
        return [];
      }
      const lines = Object.entries(this.trendErrors).filter(([n]) => !(Number(n) in this.columnErrors)).map(([, line]) => line);
      const reasons = Array.from(new Set(lines.map(line => line.message)));
      const own = this.trendError && !reasons.includes(this.trendError) ? [{
        text: this.trendError,
        retry: retryAllowed(this.trendError)
      }] : [];
      return own.concat(reasons.map(message => ({
        text: Object(external_CoreHome_["translate"])('FeinwerkDataExploration_TrendLinesNotCalculated', lines.filter(line => line.message === message).map(line => line.name).join(', '), message),
        retry: retryAllowed(message)
      })));
    },
    /** the definition whose every row the chart's time lines need ('' none) */
    fullRowsRequestKey() {
      if (!this.state || this.loading || this.error || !this.ownRows || this.view === 'table' || this.archived) {
        return '';
      }
      const {
        length
      } = this.ownRows;
      return needsFullTimeRows(this.state, length, this.maxRows, this.comparing, this.pivoting) ? this.lastDefinition : '';
    },
    chartMetric() {
      return this.shownState ? chartMetricFor(this.shownState) : '';
    },
    /** the setup as the result shows it: without the metrics an archived result leaves out */
    shownState() {
      const {
        state,
        archived
      } = this;
      if (!state || !archived || !archived.leftOut.length) {
        return state;
      }
      const metrics = state.metrics.filter(metric => !archived.leftOut.includes(metric));
      return metrics.length ? Object.assign(Object.assign({}, state), {}, {
        metrics
      }) : state;
    },
    /** the archived result's boxes: source line, pending box, notes, empty line */
    archivedView() {
      const {
        archived
      } = this;
      return archived ? archivedLayout(this.rows ? this.rows.length : 0, archived.notes) : null;
    },
    /** the left-out note offers to add the daily sum and save (through the save panel) */
    dailySumFromArchive() {
      return !!this.archived && offersDailySum(this.currentSaved, this.archived.leftOut, this.dailySumOffer);
    },
    /** a changed setup the archive does not hold: the way back to the saved one */
    savedSetupBack() {
      return offersSavedSetup(this.currentSaved, this.archiveShapeDiffers, this.comparing, !!this.error && periodRefused(this.error));
    },
    isArchived() {
      return !!this.archived;
    },
    /** above the setup: the result comes from the archive, a change of the setup leaves it */
    archivedSetupNote() {
      const {
        suggestedPeriod
      } = this;
      const parts = [Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ArchivedResultNote')];
      if (this.canCalculate) {
        parts.push(Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ArchivedResultRaw'));
      } else if (suggestedPeriod) {
        // the shorter period's link follows this sentence
        parts.push(Object(external_CoreHome_["translate"])(suggestedPeriod.date ? 'FeinwerkDataExploration_ArchivedResultShorter' : this.noSmallerPeriodKey));
      }
      return parts.join(' ');
    },
    /** the archive chip's tooltip: what it is and how the setup can change again */
    archivedChipTitle() {
      const {
        suggestedPeriod
      } = this;
      const parts = [Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ArchivedResultNote')];
      if (this.canCalculate) {
        parts.push(Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ArchivedResultRaw'));
      } else if (suggestedPeriod && suggestedPeriod.date) {
        parts.push(Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ArchivedResultShorter'), this.suggestedPeriodLabel);
      } else if (suggestedPeriod) {
        parts.push(Object(external_CoreHome_["translate"])(this.noSmallerPeriodKey));
      }
      return parts.join(' ');
    },
    /**
     * the number of visits as the table would name it, for the note of the grey values: '' while
     * the table has it, takes no metric more, or comes from the archive (with the saved ones only)
     */
    visitsToAdd() {
      const {
        catalog,
        state
      } = this;
      const visits = catalog && catalog.metrics.find(metric => metric.id === VISITS);
      if (!catalog || !state || !visits || this.archived || state.metrics.includes(VISITS) || metricReasons(state, catalog, this.offered.metrics)[VISITS]) {
        return '';
      }
      return this.actionScope && visits.nameInActionScope || visits.name;
    },
    /** the metrics the archived result leaves out, for the metric list */
    leftOutMetrics() {
      return this.archived ? this.archived.leftOut : NONE_LEFT_OUT;
    },
    /**
     * the open saved exploration answers a period the page refuses from its archive: an archived
     * table without a pivot, nothing compared, and a setup that keeps what its archive holds
     */
    archivedFits() {
      return archivedResultFits(this.currentSaved, this.archiveShapeDiffers, this.comparing);
    },
    /** the setup changes what the open saved exploration's archive holds (not sort or view) */
    archiveShapeDiffers() {
      if (!this.currentSaved || !this.state || !this.catalog) {
        return true;
      }
      const limits = {
        defaultRows: this.defaultRows,
        maxRows: this.maxRows
      };
      return archiveShapeChanged(this.currentSaved, toHashParams(this.state), String(external_CoreHome_["MatomoUrl"].parsed.value.segment || ''), this.catalog, limits);
    },
    /** "Open in exploration" shortened a report's period: say so while the page shows that range */
    shortenedNote() {
      const days = shortenedDays(external_CoreHome_["MatomoUrl"].parsed.value);
      return days > 0 ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_OpenedShortened', String(days)) : '';
    },
    largePeriodHint() {
      return largePeriodHint(this.periodVisits);
    },
    /** what the result says about the website's fast data, null when another source answered */
    fastChip() {
      const {
        period,
        date
      } = external_CoreHome_["MatomoUrl"].parsed.value;
      const {
        piwik
      } = window;
      const offsetSeconds = Number(piwik === null || piwik === void 0 ? void 0 : piwik.timezoneOffset) || 0;
      return fastChip(this.asOf, {
        period: String(period || ''),
        date: String(date || ''),
        today: websiteDay(offsetSeconds)
      }, {
        offsetSeconds,
        language: external_CoreHome_["Matomo"].language,
        hourLabels: this.hourLabels
      }, external_CoreHome_["translate"]);
    },
    /** why the archived result the address asks for did not come ('' when it did or none is) */
    reportError() {
      const {
        missedArchive
      } = this;
      const link = String(external_CoreHome_["MatomoUrl"].parsed.value.fwdeArchived || '');
      return missedArchive && missedArchive.link === link ? missedArchive.message : '';
    },
    /** the address asks for the open saved exploration's archived result of the period */
    opensReport() {
      const params = external_CoreHome_["MatomoUrl"].parsed.value;
      // once the list is there, only for one that still exists
      return !this.comparing && !this.reportError && (!this.savedLoaded || !!this.currentSaved) && opensArchive(params, Number(params.fwdeSaved));
    },
    /** the page can calculate the period: it did, or its visits are not too many */
    periodFits() {
      const {
        periodVisits
      } = this;
      return !this.suggestedPeriod && !!periodVisits && (periodVisits.fast || !needsSmallerPeriod(periodVisits, false));
    },
    /** the address asks for the archived result, and the page can calculate the period too */
    canCalculate() {
      return !!this.archived && this.opensReport && (this.periodFits || this.calculatedWindow === this.windowKey());
    },
    /**
     * the archive answers and nothing else can: a changed setup needs a shorter period (not where
     * it stands in once for the fast data, which has the period, nor on the way to a calculation,
     * as long as that is not the one that was too slow)
     */
    archivedOnly() {
      var _this$periodVisits;
      return !!this.archived && !this.canCalculate && !(this.periodFits && (this.loading && !this.slowArchive || !!((_this$periodVisits = this.periodVisits) !== null && _this$periodVisits !== void 0 && _this$periodVisits.fast)));
    },
    slowHint() {
      // its advice is about Matomo's own tables
      if (this.asOf) {
        return '';
      }
      return slowHint(this.elapsedMs, this.periodVisits, this.loading, this.error);
    },
    suggestedPeriodLabel() {
      var _this$suggestedPeriod;
      return suggestedPeriodLabel(((_this$suggestedPeriod = this.suggestedPeriod) === null || _this$suggestedPeriod === void 0 ? void 0 : _this$suggestedPeriod.days) || 0);
    },
    /** beside the error of a table no column is named: the messages belong to the table before */
    failedColumns() {
      return this.error ? [] : this.failed;
    },
    /** the first compared column the fast data took too long for: its message has the offer */
    slowColumn() {
      const slow = this.failedColumns.find(column => fastDataTooSlow(column.message));
      return slow ? slow.n : null;
    },
    /** what each column failed with, by its place in the table, which leaves those columns empty */
    columnErrors() {
      return Object.fromEntries(this.failed.map(column => [column.n, column.message]));
    },
    /** what to load instead when the fast data took too long, null for any other error */
    shorterPart() {
      if (!fastDataTooSlow(this.error) && this.slowColumn === null) {
        return null;
      }
      const {
        period,
        date
      } = external_CoreHome_["MatomoUrl"].parsed.value;
      const info = this.fastInfo;
      return shorterPart(String(period || ''), String(date || ''), this.websiteToday(), info && info.complete ? String(info.firstDay || '') : '');
    },
    /**
     * the setup without what needs fast data, null where that is not offered: also while the
     * period is not known to fit into Matomo's own tables
     */
    withoutFastData() {
      const {
        periodVisits
      } = this;
      const periodFits = !!periodVisits && !this.suggestedPeriod && (periodVisits.fast ? this.liveHasPeriod === true : !needsSmallerPeriod(periodVisits, false));
      return periodFits ? this.liveSetup : null;
    },
    /** refused without fast data: the setup that does not need it */
    liveSetup() {
      return this.state && fastDataMissed(this.error) ? liveSetup(this.state) : null;
    },
    /** fast data has the period, so nobody has asked whether Matomo's own tables have it too */
    asksForLivePeriod() {
      return !!this.liveSetup && !!this.periodVisits && this.periodVisits.fast && !this.suggestedPeriod && this.liveHasPeriod === null;
    },
    canRetry() {
      // a website's fast data may have the days or the time in a moment
      return retryAllowed(this.error) || fastDataMissed(this.error) && !!this.fastInfo && this.fastInfo.active;
    },
    noSmallerPeriodKey() {
      return noSmallerPeriodKeyForUser();
    },
    visitsLogEnabled() {
      const {
        piwik
      } = window;
      return !!(piwik && piwik.visitorLogEnabled);
    },
    title() {
      return this.currentSaved ? this.currentSaved.name : this.resultName;
    },
    resultName() {
      return this.catalog && this.state ? resultTitle(this.state, this.catalog) : '';
    },
    /** the open saved exploration's description, '' without one */
    savedText() {
      return this.currentSaved ? savedDescription(this.currentSaved) : '';
    },
    currentSaved() {
      // a KPI card opens as its exploration on this page
      return findSaved(this.saved, String(external_CoreHome_["MatomoUrl"].parsed.value.fwdeSaved || ''), ['table', 'kpi']);
    },
    /** The page shows another setup than the open saved exploration (changed, or an older link). */
    savedChanged() {
      if (!this.currentSaved || !this.state || !this.catalog) {
        return false;
      }
      const limits = {
        defaultRows: this.defaultRows,
        maxRows: this.maxRows
      };
      const segment = String(external_CoreHome_["MatomoUrl"].parsed.value.segment || '');
      return differsFromSaved(this.currentSaved, toHashParams(this.state), segment, this.catalog, limits);
    },
    login() {
      const {
        piwik
      } = window;
      return String(piwik && piwik.userLogin || '');
    },
    periodDays() {
      const parsed = external_CoreHome_["MatomoUrl"].parsed.value;
      const today = new Date().toISOString().substring(0, 10);
      return period_periodDays(String(parsed.period), String(parsed.date), today);
    },
    /** the periods of the raw data check: the own one, then each distinct compared period */
    coverageRequestList() {
      const parsed = external_CoreHome_["MatomoUrl"].parsed.value;
      return coverageRequests({
        period: String(parsed.period || ''),
        date: String(parsed.date || '')
      }, this.comparing ? this.comparison.columns : []);
    },
    coverageRequestKey() {
      return JSON.stringify(this.coverageRequestList.map(request => [request.period, request.date]));
    },
    /** each request's warning line ('' when complete or not answered yet) */
    coverageLineByKey() {
      const periods = external_CoreHome_["ComparisonsStoreInstance"].getPeriodComparisons();
      const lines = {};
      this.coverageRequestList.forEach(request => {
        const result = this.coverage[request.key];
        if (result) {
          lines[request.key] = coverageLine({
            title: this.coverageTitle(request, periods),
            own: request.key === 'own',
            result
          }, external_CoreHome_["Matomo"].language, external_CoreHome_["translate"]);
        }
      });
      return lines;
    },
    coverageWarning() {
      const periods = external_CoreHome_["ComparisonsStoreInstance"].getPeriodComparisons();
      const entries = this.coverageRequestList.filter(request => this.coverage[request.key]).map(request => ({
        title: this.coverageTitle(request, periods),
        own: request.key === 'own',
        result: this.coverage[request.key]
      }));
      return coverageLines(entries, external_CoreHome_["Matomo"].language, external_CoreHome_["translate"]);
    },
    /** days the button cuts from every period; null without an answer for each period */
    coverageCut() {
      const results = this.coverageRequestList.map(request => this.coverage[request.key]);
      return results.every(result => result) ? cutDays(results) : null;
    },
    /** the cut button's label and title, null when no cut is offered */
    coverageCutButton() {
      if (this.coverageCut === null) {
        return null;
      }
      const results = this.coverageRequestList.map(request => this.coverage[request.key]);
      return cutButton(results, this.coverageCut, external_CoreHome_["Matomo"].language, external_CoreHome_["translate"]);
    },
    /**
     * The open saved exploration whose report is to be compared with the raw data: some of the
     * period's days lack it, and the page can show the report's figures ('' when not).
     */
    reportRequestKey() {
      const {
        own
      } = this.coverage;
      const saved = this.currentSaved;
      if (this.comparing || this.archived || !own || own.complete || !saved || !this.archivedFits) {
        return '';
      }
      const {
        period,
        date
      } = external_CoreHome_["MatomoUrl"].parsed.value;
      return [saved.id, saved.updated, period, date].join('|');
    },
    /** the comparison to ask for: not while the page asks for the report's figures themselves */
    reportCheckKey() {
      return this.opensReport ? '' : this.reportRequestKey;
    },
    /** the report has more of the period's days: the warning leads to its figures */
    reportHasMore() {
      return !!this.reportChecks[this.reportRequestKey];
    },
    coverageColumnWarnings() {
      return columnWarnings(this.coverageRequestList, this.coverageLineByKey);
    },
    /** only fast data answers the setup */
    needsFast() {
      return !!this.state && needsFastData(this.state);
    },
    /**
     * a setup beyond the limits of a Matomo without fast data (from a link of another one) would
     * become a report that only shows its refusal; a saved one can still be changed and deleted
     */
    saveBlocked() {
      return this.needsFast && !this.fastData && !this.currentSaved && fastDataMissed(this.error) ? this.error : '';
    },
    /** a refusal for the period stands calm, with the shorter period in its box */
    refusal() {
      // no period makes Matomo's tables answer a setup that needs fast data
      return refusalBox(periodRefused(this.error), this.needsFast ? null : this.suggestedPeriod, this.archivedHint, fastDataMissed(this.error));
    },
    /**
     * The archived report's one click in the error's box, which is calm then: the exploration was
     * refused for its period and its saved version's report covers any period.
     */
    archivedAction() {
      const hint = this.archivedHint;
      return (hint === 'open' || hint === 'show') && periodRefused(this.error) ? hint : '';
    },
    /**
     * the archived exploration's report hint for a period it cannot cover (archived reports); none
     * while the setup differs from the saved one, which its report holds
     */
    archivedHint() {
      return archivedReportHint(this.currentSaved, this.savedChanged);
    },
    /**
     * the first day a changed archived exploration rebuilds (archive_history_months or the raw
     * data's start): a change of what shapes its archive starts its history again (the panel warns)
     */
    historyLostFrom() {
      const {
        currentSaved,
        archiveShapeDiffers,
        archiveHistoryFrom
      } = this;
      const from = historyLostFrom(currentSaved, archiveShapeDiffers, archiveHistoryFrom);
      return from ? formatDate(from, external_CoreHome_["Matomo"].language) : '';
    }
  },
  watch: {
    /** a new exploration saved after a refusal: its period is asked again (saveExploration) */
    currentSaved(saved, before) {
      if (saved && this.rerunFor && saved.id === this.rerunFor) {
        this.rerunFor = 0;
        if (this.error && periodRefused(this.error)) {
          this.run();
        }
      }
      // another exploration than the one whose archive shows, or one whose archive can answer the
      // period refused before: once its setup is read (a changed one runs by itself)
      const other = (saved ? saved.id : 0) !== (before ? before.id : 0);
      this.$nextTick(() => {
        this.leaveOtherArchive();
        if (other && !this.unmounted && !this.loading && this.error && periodRefused(this.error) && this.archivedFits) {
          this.run();
        }
      });
    },
    asksForLivePeriod(asks) {
      if (asks) {
        this.askForLivePeriod();
      }
    },
    /** wide screens: the archived view starts with the setup folded (foldOnArchived) */
    isArchived(isArchived, wasArchived) {
      var _this$$el$querySelect;
      const fold = foldOnArchived(wasArchived, isArchived, {
        folded: this.setupFolded,
        auto: this.setupAutoFolded
      }, setupFolded(browserStorage(), matchesMedia(MID_PAGE_QUERY)));
      // the setup folds away under the focus (a metric chosen back): it goes to the Setup button
      const active = document.activeElement;
      const inSetup = !!active && !!((_this$$el$querySelect = this.$el.querySelector('#fwde-setup')) !== null && _this$$el$querySelect !== void 0 && _this$$el$querySelect.contains(active));
      this.setupFolded = fold.folded;
      this.setupAutoFolded = fold.auto;
      if (fold.folded && inSetup) {
        this.$nextTick(() => this.focusSetupButton());
      }
    },
    donutNeedsOthers(needed) {
      if (needed) {
        this.calculateOthers();
      }
    },
    hashState() {
      // back/forward or a pasted link changed the exploration parameters
      this.readState();
    },
    opensReport() {
      // another exploration under the same setup and address key
      this.readState();
    },
    reportCheckKey(key) {
      if (key !== '' && !(key in this.reportChecks)) {
        this.checkReport(key);
      }
    },
    trendRequestKey(key) {
      if (key !== '' && key !== this.trendKey) {
        this.loadTrend(key);
      }
    },
    totalRequestKey(key) {
      if (key !== '') {
        this.loadTotal(key);
      }
    },
    // after the watchers above: by then the chart's question of a new table is open
    totalTurn: {
      handler(turn) {
        if (turn) {
          this.runTotal();
        }
      },
      flush: 'post'
    },
    coverageRequestKey() {
      if (this.coverageLoader) {
        this.coverageLoader.update(this.coverageRequestList);
      }
    },
    fullRowsRequestKey(key) {
      if (key !== '' && key !== this.fullRowsKey) {
        this.loadFullRows(key);
      }
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    titleText: titleText,
    shorterPartLabel: shorterPartLabel,
    withoutLabel: withoutLabel,
    readState() {
      if (!this.catalog) {
        return;
      }
      const limits = {
        defaultRows: this.defaultRows,
        maxRows: this.maxRows
      };
      const state = parseState(external_CoreHome_["MatomoUrl"].parsed.value, this.catalog, limits);
      this.state = state;
      // "Explore this row" from a report: open the second-dimension picker once
      if (external_CoreHome_["MatomoUrl"].parsed.value.fwdeBreakdown === '1') {
        this.openNextDimension();
        external_CoreHome_["MatomoUrl"].updateHash(Object.assign(Object.assign({}, external_CoreHome_["MatomoUrl"].hashParsed.value), {}, {
          fwdeBreakdown: ''
        }));
      }
      const definition = this.definitionOf(state);
      if (definition !== this.lastDefinition) {
        const first = this.lastDefinition === '';
        this.lastDefinition = definition;
        // a trend of the old setup is void: its open and further requests stop
        if (this.trendAbort) {
          this.trendAbort.abort();
        }
        // an unfinished one is asked again when this setup comes back
        if (this.trendLoading) {
          this.trendKey = '';
        }
        // so is a total of another setup (a sorting or a row limit keeps it)
        if (this.totalFor !== totalKey(state, external_CoreHome_["MatomoUrl"].parsed.value)) {
          this.dropTotal();
        }
        // so are the chart's full rows
        if (this.fullRowsAbort) {
          this.fullRowsAbort.abort();
        }
        this.fullRows = null;
        this.fullRowsKey = '';
        // a short pause, so a few quick changes start one request; the table is dimmed meanwhile
        window.clearTimeout(this.runTimer);
        if (first) {
          this.run();
        } else {
          // an answer still on its way belongs to the old setup: never shown, nothing follows it
          this.guard.start();
          this.othersGuard.start();
          this.loading = true;
          this.runTimer = window.setTimeout(() => {
            this.runTimer = 0;
            this.run();
          }, RUN_DELAY_MS);
        }
      }
    },
    /** what a result belongs to: another one starts a new run */
    definitionOf(state) {
      return JSON.stringify([toDefinition(state, this.comparing), this.comparing ? this.comparison.columns : [], this.opensReport]);
    },
    /** a change of the exploration: validated, then into the URL hash (which runs it) */
    update(change) {
      if (!this.state || !this.catalog) {
        return;
      }
      const next = Object.assign(Object.assign({}, this.state), change);
      if (change.dimensions) {
        const {
          dimensions
        } = this.state;
        if (!change.sort) {
          Object.assign(next, sortFollowsDimensions(next, dimensions, change.dimensions));
        }
        next.filters = filtersFollowDimensions(next.filters, dimensions, change.dimensions, this.offered.hidden);
        // the condition of a dimension that left cannot stay as the alternative to a number
        const clash = hiddenBesideNumber(next.filters, next.groupMatch, next.match);
        next.filters = next.filters.filter((_, index) => !clash.includes(index));
      }
      const limits = {
        defaultRows: this.defaultRows,
        maxRows: this.maxRows
      };
      // re-validate: e.g. a removed dimension makes filters and the sort column on it invalid
      const valid = parseState(toHashParams(next), this.catalog, limits);
      external_CoreHome_["MatomoUrl"].updateHash(Object.assign(Object.assign(Object.assign({}, external_CoreHome_["MatomoUrl"].hashParsed.value), toHashParams(valid)), {}, {
        fwdeBreakdown: ''
      }));
    },
    addVisits() {
      if (this.visitsToAdd && this.state) {
        this.update({
          metrics: this.state.metrics.concat([VISITS])
        });
      }
    },
    removeComparedPeriod(index) {
      external_CoreHome_["MatomoUrl"].updateHash(withoutPeriod(external_CoreHome_["MatomoUrl"].hashParsed.value, index));
    },
    /** An example question replaces the setup; the row limit and the full values stay. */
    openExample(setup) {
      if (this.state) {
        external_CoreHome_["MatomoUrl"].updateHash(Object.assign(Object.assign(Object.assign({}, external_CoreHome_["MatomoUrl"].hashParsed.value), toHashParams(Object.assign(Object.assign({}, this.state), setup))), {}, {
          fwdeBreakdown: ''
        }));
      }
    },
    /** The period was not counted because the fast data had it, and it did not answer after all. */
    offerAfterRefusal(error) {
      if (error && periodRefused(error) && this.periodVisits && this.periodVisits.fast && !this.suggestedPeriod) {
        this.suggestPeriod();
      }
    },
    /** Asks for the most recent days that fit when the period is too large or too long. */
    offerSmallerPeriod(countFailed) {
      if (needsSmallerPeriod(this.periodVisits, countFailed)) {
        this.suggestPeriod();
      }
    },
    suggestPeriod() {
      loadSuggestedPeriod().then(suggestion => {
        this.suggestedPeriod = suggestion || {};
      }).catch(() => undefined);
    },
    /**
     * The most recent days Matomo's own tables can read: the whole period where they begin with
     * it. Only the answer is kept: shorter ones are no offer for a setup that needs fast data.
     */
    askForLivePeriod() {
      loadSuggestedPeriod().then(suggestion => {
        const {
          period,
          date
        } = external_CoreHome_["MatomoUrl"].parsed.value;
        const range = suggestion ? suggestion.date : undefined;
        this.liveHasPeriod = coversStart(range, String(period), String(date), this.websiteToday());
      }).catch(() => undefined);
    },
    /**
     * The archived result belongs to one saved exploration: another one with the same setup (a
     * copy, one chosen from the list) asks its own archive, and none is left when it is deleted. A
     * KPI card or a copy that is not archived keeps the result it was saved from.
     */
    leaveOtherArchive() {
      const id = this.currentSaved ? this.currentSaved.id : 0;
      if (!this.unmounted && this.archived && !this.loading && id !== this.archivedId && (id === 0 || this.archivedFits)) {
        this.run();
      }
    },
    /** Whether the open exploration's report has more of the period's days than the raw data. */
    checkReport(key) {
      const {
        period,
        date
      } = external_CoreHome_["MatomoUrl"].parsed.value;
      const id = this.currentSaved ? this.currentSaved.id : 0;
      loadRawCoverage(String(period), String(date), new AbortController(), id).then(answer => {
        this.reportChecks = Object.assign(Object.assign({}, this.reportChecks), {}, {
          [key]: !!answer.reportHasMore
        });
      }).catch(() => undefined);
    },
    /**
     * The report's figures from the archive, for a period the raw data has lost days of, or back to
     * the page's own calculation. The address says which, so a shared link and the browser's back
     * button keep it. The clicked link goes, so the focus goes on to the result's title.
     */
    showReportFigures(fromArchive) {
      const {
        period,
        date
      } = external_CoreHome_["MatomoUrl"].parsed.value;
      const id = this.currentSaved ? this.currentSaved.id : 0;
      this.$refs.resultTitle.focus();
      external_CoreHome_["MatomoUrl"].updateHash(Object.assign(Object.assign({}, external_CoreHome_["MatomoUrl"].hashParsed.value), {}, {
        fwdeArchived: fromArchive ? `${id},${period},${date}` : ''
      }));
      // asked for again after it did not come: the address stays the same (watcher opensReport)
      this.missedArchive = null;
    },
    /** The archived exploration's own menu page, for the same period (archived reports). */
    openArchivedReport() {
      const saved = this.currentSaved;
      if (saved && saved.menu) {
        this.openReportPage(saved.menu, saved.id);
      }
    },
    /**
     * Places the archived exploration under Explorations and opens its report there once Matomo's
     * menu has loaded again (opening the page cancels a reload still running, and the new page is
     * then never found).
     */
    showArchivedReport() {
      const saved = this.currentSaved;
      if (!saved || this.placingArchived) {
        return;
      }
      const menu = DEFAULT_MENU;
      this.placingArchived = true;
      setSavedMenu(saved.id, menu).then(() => menuLoaded()).then(() => {
        const hash = external_CoreHome_["MatomoUrl"].hashParsed.value;
        if (stillShowing(saved.id, hash, this.unmounted)) {
          this.openReportPage(menu, saved.id);
        }
      }).catch(e => {
        this.error = errorText(e);
      }).finally(() => {
        this.placingArchived = false;
      });
    },
    /** the save panel's offer: the daily sum right after unique visitors (the table runs again) */
    addDailySum() {
      if (this.state) {
        this.update({
          metrics: withDailySum(this.state.metrics)
        });
      }
    },
    /**
     * The archived view's left-out note: the daily sum added, then the save panel, which names
     * what the exploration's history keeps and offers to save it as a new one
     */
    addDailySumAndSave() {
      this.addDailySum();
      const dialog = this.$refs.saveDialog;
      if (dialog && !dialog.open) {
        dialog.toggle();
      }
    },
    /**
     * back to the saved exploration's setup after a change, for the page's period; the focus
     * goes to the Setup button (the box with this link goes with the refusal)
     */
    backToSavedSetup() {
      if (this.currentSaved) {
        this.focusSetupButton();
        this.openSaved(this.currentSaved);
      }
    },
    /** The setup that needs no fast data; the button goes with its box, so the focus goes on. */
    showWithoutFastData() {
      if (this.withoutFastData) {
        this.focusSetupButton();
        this.update(this.withoutFastData.change);
      }
    },
    /** a dimension or a metric as the page names it */
    nameOf(id) {
      const {
        catalog
      } = this;
      const dimension = catalog && catalog.dimensions.find(d => d.id === id);
      const metric = catalog && catalog.metrics.find(m => m.id === id);
      return (dimension === null || dimension === void 0 ? void 0 : dimension.name) || this.actionScope && (metric === null || metric === void 0 ? void 0 : metric.nameInActionScope) || (metric === null || metric === void 0 ? void 0 : metric.name) || id;
    },
    /** the Setup button the screen shows: the fold on wide screens, the toggle on narrow ones */
    focusSetupButton(preventScroll = false) {
      const root = this.$el;
      const button = [...root.querySelectorAll('.fwde-setup-fold, .fwde-setup-toggle')].find(el => el.offsetParent !== null);
      if (button) {
        button.focus({
          preventScroll
        });
      }
    },
    openReportPage(menu, id) {
      const saved = this.saved.find(one => one.id === id);
      const hash = external_CoreHome_["MatomoUrl"].hashParsed.value;
      external_CoreHome_["MatomoUrl"].updateHash(saved ? reportPageHash(hash, saved, menu) : Object.assign(Object.assign({}, hash), {}, {
        category: menu,
        subcategory: `fwdeSaved${id}`
      }));
    },
    /** A period's name in the raw data warning: Matomo's title of the period as compared. */
    coverageTitle(request, periods) {
      if (request.key === 'own') {
        return periods.length ? periods[0].title : '';
      }
      const column = this.comparison.columns[request.columns[0] - 1];
      return column ? column.periodTitle || column.title : request.date;
    },
    /** Every period from the same later day on, so all are complete and equally long. */
    showCompleteDays() {
      const {
        own
      } = this.coverage;
      if (!own || this.coverageCut === null) {
        return;
      }
      const compared = {};
      this.coverageRequestList.forEach(request => {
        if (request.key !== 'own' && this.coverage[request.key]) {
          compared[`${request.period}|${request.date}`] = this.coverage[request.key];
        }
      });
      this.showPeriod(cutHash(external_CoreHome_["MatomoUrl"].hashParsed.value, own, compared, this.coverageCut));
    },
    websiteToday() {
      const {
        piwik
      } = window;
      return websiteDay(Number(piwik === null || piwik === void 0 ? void 0 : piwik.timezoneOffset) || 0);
    },
    showShorterPart() {
      if (this.shorterPart) {
        const {
          period,
          date
        } = external_CoreHome_["MatomoUrl"].parsed.value;
        this.showPeriod(shorterHash(Object.assign(Object.assign({}, external_CoreHome_["MatomoUrl"].hashParsed.value), {}, {
          period,
          date
        }), this.shorterPart, this.websiteToday()));
      }
    },
    /**
     * Another period for the same exploration: Matomo draws the page anew, and the link that led
     * there goes with it, so the focus goes on to the Setup button.
     */
    showPeriod(hash) {
      rememberFocus('setup');
      external_CoreHome_["MatomoUrl"].updateHash(hash);
    },
    /** a range of days */
    showFrom(range) {
      this.showPeriod(Object.assign(Object.assign({}, external_CoreHome_["MatomoUrl"].hashParsed.value), {}, {
        period: 'range',
        date: range
      }));
    },
    showDays([first, last]) {
      if (first !== last) {
        this.showFrom(`${first},${last}`);
        return;
      }
      this.showPeriod(Object.assign(Object.assign({}, external_CoreHome_["MatomoUrl"].hashParsed.value), {}, {
        period: 'day',
        date: first
      }));
    },
    /**
     * The save panel's segment choice: the website's segments only where an admin may choose
     * (the widget leaves them out, it is configured for every menu); without an answer the
     * panel shows no choice.
     */
    loadSegmentChoice() {
      const offered = this.segmentChoice;
      if (!offered) {
        return;
      }
      if (!offered.offered || !offered.canChoose) {
        this.savePanelSegments = Object.assign(Object.assign({}, offered), {}, {
          count: 0,
          names: []
        });
        return;
      }
      loadSegmentChoice().then(choice => {
        this.savePanelSegments = choice;
      }).catch(() => undefined);
    },
    /**
     * The saved explorations the user may open; without them the page works as before.
     *
     * @param openFromLink a link that names only a saved exploration (a bookmark) opens its setup
     */
    loadSavedList(openFromLink = false) {
      return loadSaved().then(list => {
        this.saved = list;
        this.savedLoaded = true;
        const linked = this.currentSaved;
        if (openFromLink && linked && linkNamesOnlySaved(external_CoreHome_["MatomoUrl"].hashParsed.value)) {
          this.openSaved(linked);
          return this.addressFollows(linked);
        }
        return undefined;
      }).catch(() => undefined);
    },
    /**
     * Once Matomo's address store names the opened exploration's setup: it follows an address only
     * with the browser's hashchange event. An exploration that sets nothing leaves the link as is.
     */
    addressFollows(saved) {
      const still = () => linkNamesOnlySaved(external_CoreHome_["MatomoUrl"].hashParsed.value);
      if (linkNamesOnlySaved(savedHashParams(saved)) || !still()) {
        return Promise.resolve();
      }
      return new Promise(resolve => {
        const stop = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["watch"])(still, () => {
          stop();
          resolve();
        });
      });
    },
    /**
     * A delete in the manage panel: the list again, and the open exploration, when it was the one,
     * stays on screen as a new one, as after a delete in the save panel (deleteCurrent).
     */
    savedDeleted(id) {
      this.loadSavedList().then(() => {
        const hash = external_CoreHome_["MatomoUrl"].hashParsed.value;
        if (String(hash.fwdeSaved || '') === String(id)) {
          external_CoreHome_["MatomoUrl"].updateHash(Object.assign(Object.assign({}, hash), {}, {
            fwdeSaved: ''
          }));
        }
      });
    },
    /**
     * Opens a saved exploration (its state and segment), or a new one with the default state.
     * Picked by the user, the focus follows it: to the result on a phone, else to the list, and
     * it is calculated as on every first view.
     */
    openSaved(saved, isPicked = false) {
      const hash = Object.assign({}, external_CoreHome_["MatomoUrl"].hashParsed.value);
      if (!saved || isPicked) {
        hash.fwdeArchived = '';
      }
      if (saved) {
        const params = savedHashParams(saved);
        // phones show the setup or the result: now it is the result that was asked for
        const showsResult = this.setupOpen && matchesMedia(NARROW_PAGE_QUERY);
        if (isPicked) {
          rememberSavedFocus(showsResult ? 'result' : 'list', hash.segment, params.segment);
        }
        external_CoreHome_["MatomoUrl"].updateHash(Object.assign(Object.assign({}, hash), params));
        if (showsResult) {
          this.showResult();
        }
        return;
      }
      STATE_KEYS.forEach(key => {
        hash[key] = '';
      });
      external_CoreHome_["MatomoUrl"].updateHash(Object.assign(Object.assign({}, hash), {}, {
        fwdeSaved: ''
      }));
    },
    saveExploration(event) {
      if (!this.state) {
        return;
      }
      const explored = stateToSave(toHashParams(this.state));
      const fields = {
        name: event.name,
        // the menu place, the segment choice and the description go into the saved state, never
        // into the link (saved reports); a KPI card keeps its settings instead of the first two
        state: withDescription(event.card ? withCard(explored, event.card) : withArchiveSegments(withMenu(explored, event.menu), !!event.archiveSegments), event.description),
        segment: String(external_CoreHome_["MatomoUrl"].parsed.value.segment || ''),
        shared: event.shared
      };
      const current = this.currentSaved;
      // a saved funnel is never overwritten by a table, a table never by a card (and back)
      const request = current && current.canEdit && !event.asNew && savedKind(current) === (event.card ? 'kpi' : 'table') ? updateSaved(current.id, fields).then(() => current.id) : addSaved(fields).then(result => Number(result.id));
      this.saveBusy = true;
      this.saveError = '';
      // the conditions that go out: taken over from the stored state only while the page still
      // has them
      const sentFilters = String(external_CoreHome_["MatomoUrl"].hashParsed.value.fwdeFilters || '');
      request.then(id => this.loadSavedList().then(() => {
        const hash = external_CoreHome_["MatomoUrl"].hashParsed.value;
        const same = String(hash.fwdeSaved || '') === String(id);
        // a period refused for the changed setup is asked again, now that a saved exploration
        // holds it (its archive answers, or its history is prepared): at once when the link stays
        // the same, else once it names the new exploration (watcher currentSaved)
        if (this.error && periodRefused(this.error)) {
          if (same) {
            this.run();
          } else {
            this.rerunFor = Number(id);
          }
        }
        // the server stores conditions on translated values as codes: the page takes them over, so
        // it shows what is saved (and no unsaved change)
        const stored = this.saved.find(item => item.id === Number(id));
        const filters = stored ? String(stored.state.fwdeFilters || '') : null;
        const next = Object.assign(Object.assign({}, hash), {}, {
          fwdeSaved: String(id)
        });
        if (!same) {
          // the archived result was the other exploration's
          next.fwdeArchived = '';
        }
        const shown = String(hash.fwdeFilters || '');
        if (filters !== null && filters !== shown && shown === sentFilters) {
          next.fwdeFilters = filters;
        }
        external_CoreHome_["MatomoUrl"].updateHash(next);
      })).catch(e => {
        this.saveError = errorText(e);
      }).finally(() => {
        this.saveBusy = false;
      });
    },
    deleteCurrent() {
      const current = this.currentSaved;
      if (!current) {
        return;
      }
      this.saveBusy = true;
      this.saveError = '';
      deleteSaved(current.id).then(() => this.loadSavedList()).then(() => {
        external_CoreHome_["MatomoUrl"].updateHash(Object.assign(Object.assign({}, external_CoreHome_["MatomoUrl"].hashParsed.value), {}, {
          fwdeSaved: ''
        }));
      }).catch(e => {
        this.saveError = errorText(e);
      }).finally(() => {
        this.saveBusy = false;
      });
    },
    filterToRow(row) {
      if (this.state) {
        this.update(rowFilterState(this.state, row, this.offered.filters));
      }
    },
    breakDownRow(row) {
      this.filterToRow(row);
      this.openNextDimension();
    },
    /** The page drawn anew for another period, or the segment of a saved one just opened. */
    focusAfterSaved() {
      const focus = takeSavedFocus();
      if (!focus) {
        return;
      }
      // the list is there once the saved explorations are
      const ready = focus === 'list' && this.savedListLoad || Promise.resolve();
      ready.then(() => this.$nextTick()).then(() => {
        if (this.unmounted || !focusIsNowhere()) {
          return;
        }
        if (focus === 'result') {
          this.showResult();
          return;
        }
        const list = focus === 'list' ? this.$el.querySelector('#fwde-saved-select') : null;
        if (list) {
          list.focus({
            preventScroll: true
          });
        }
        // the new page has its setup folded: what is not shown takes no focus
        if (focusIsNowhere()) {
          this.focusSetupButton(true);
        }
      });
    },
    /**
     * Narrow screens: close the setup and bring the result into view, the focus on the setup
     * button above it.
     */
    showResult() {
      this.setupOpen = false;
      this.$nextTick(() => {
        const toggle = this.$el.querySelector('.fwde-setup-toggle');
        if (toggle) {
          toggle.scrollIntoView({
            block: 'start'
          });
          toggle.focus({
            preventScroll: true
          });
        }
      });
    },
    /** wide screens: the setup column folded away or shown, remembered for the next visit */
    toggleSetupFold() {
      this.setupFolded = !this.setupFolded;
      this.setupAutoFolded = false;
      // the archived view's choice lasts for the view: the one remembered stays
      if (!this.archived) {
        rememberSetupFolded(browserStorage(), this.setupFolded);
      }
    },
    /** the dimension picker's next empty slot ("break down", "Explore this row") */
    openNextDimension() {
      this.setupOpen = true;
      // shown for this step, the remembered choice stays
      this.setupFolded = false;
      this.setupAutoFolded = false;
      this.$nextTick(() => {
        const picker = this.$refs.dimensionPicker;
        if (picker) {
          const chosen = this.state ? this.state.dimensions.length : 1;
          picker.openSlot = Math.min(this.offered.dimensions - 1, chosen);
          if (picker.$el) {
            picker.$el.scrollIntoView({
              block: 'nearest'
            });
          }
        }
      });
    },
    /** Matomo's segmented visits log: the row's visits within the page's segment. */
    showRowVisits(row) {
      const asked = visitsLogRequest(String(external_CoreHome_["MatomoUrl"].parsed.value.segment || ''), row);
      const log = window.SegmentedVisitorLog;
      if (asked && log) {
        log.show('FeinwerkDataExploration.getExploration', asked.segment, asked.params);
      }
    },
    sortBy(column) {
      if (!this.state) {
        return;
      }
      const isDescending = this.state.sort === column && this.state.sortOrder === 'desc';
      const sortOrder = isDescending ? 'asc' : 'desc';
      this.update({
        sort: column,
        sortOrder
      });
    },
    /** "Try again" of the whole table; the button goes with its box, so the focus goes on. */
    runAgain() {
      this.focusSetupButton(true);
      this.run();
    },
    run() {
      this.source = '';
      this.wanted = '';
      this.ask();
    },
    /** where a question about the shown table goes; null on a Matomo without fast data */
    question(kind) {
      return this.fastData ? {
        source: followingSource(this.asOf),
        place: placeOf(kind)
      } : null;
    },
    /**
     * An answer that follows the table came from another source: the fast data went away in
     * between. The whole view is then asked again from Matomo's own tables, once (they answer
     * everything from there on). `wanted`: what the user had asked for with that question.
     */
    lostFastData(asOf, wanted = '') {
      if (!this.asOf || asOf) {
        return false;
      }
      [this.trendAbort, this.fullRowsAbort].forEach(open => open && open.abort());
      this.trendKey = '';
      this.fullRowsKey = '';
      this.fullRows = null;
      this.dropTotal();
      // the setup was changed a moment ago: it is asked from the start anyway
      if (!this.runTimer) {
        this.source = 'live';
        this.wanted = wanted;
        this.ask();
      }
      return true;
    },
    ask() {
      if (!this.state) {
        return;
      }
      this.loading = true;
      this.columnsOnly = false;
      this.error = '';
      // one exploration at a time: a change while one runs starts when it ends (see runQueue)
      if (this.queue.request()) {
        this.start();
      }
    },
    /**
     * The comparison table, column by column: first the own view with its
     * total and shares (asked as its own column 1), then each comparison in its own request; a
     * column that fails gets a hint, the others stay.
     */
    runCompared(state, latest, abortController, took) {
      return this.askColumn(state, 0, abortController, took).then(first => {
        if (!latest()) {
          return undefined;
        }
        this.rows = withoutComparisonColumns(first);
        this.asOf = asOfRows(first);
        this.keepBoxFocus(() => {
          this.failed = [];
        });
        // each of them is asked for now
        this.retries = [];
        const rest = remainingColumns(this.rows, this.comparison.columns);
        return this.askColumns(state, rest, latest, abortController, took);
      });
    },
    /** One column in a request with its own time limit: the slow hint measures the longest. */
    askColumn(state, n, abortController, took) {
      const started = Date.now();
      const question = this.question(`column${n}`);
      if (question && n === 0) {
        question.source = this.source;
      }
      const column = this.comparison.columns[n];
      return runComparison(state, column, abortController, question).then(rows => {
        took(Date.now() - started);
        return rows;
      });
    },
    /** Compared columns one after another; one that fails is named above the table. */
    askColumns(state, indices, latest, abortController, took) {
      const {
        columns
      } = this.comparison;
      return requestColumns(indices, n => this.askColumn(state, n, abortController, took), () => latest() && !abortController.signal.aborted, (n, rows) => {
        if (this.rows && !this.lostFastData(asOfRows(rows))) {
          this.rows = mergeColumn(this.rows, rows, n);
          this.setColumnError(n, '');
          // the column is there again: its line is worth another try, with the trend
          if (n in this.trendErrors) {
            this.trendKey = '';
          }
        }
      }, (n, e) => {
        this.setColumnError(n, columnFailure(errorText(e), columns[n]), columns[n].title);
      });
    },
    /**
     * Makes a change to the box of failed columns. The focus stays on the button of a column that
     * moves to another message; one that goes hands it on to the next "Try again" there, the last
     * one to the setup, and the page stays where its user reads. A focus that is elsewhere is left
     * alone.
     */
    keepBoxFocus(change) {
      var _document$activeEleme;
      const root = this.$el;
      const box = this.failed.length ? root.querySelector('.fwde-failed') : null;
      const focused = !!box && box.contains(document.activeElement);
      const at = (_document$activeEleme = document.activeElement) === null || _document$activeEleme === void 0 ? void 0 : _document$activeEleme.getAttribute('data-column');
      change();
      if (!focused) {
        return;
      }
      this.$nextTick(() => {
        if (this.unmounted || !focusIsNowhere()) {
          return;
        }
        const button = '.fwde-failed .fwde-retry-column';
        const next = root.querySelector(`${button}[data-column="${at}"]`) || root.querySelector(button);
        if (next) {
          next.focus({
            preventScroll: true
          });
        } else {
          this.focusSetupButton(true);
        }
      });
    },
    /** What a compared column failed with, '' once it has answered. */
    setColumnError(n, error, name = '') {
      const others = this.failed.filter(column => column.n !== n);
      this.keepBoxFocus(() => {
        this.failed = !error ? others : [...others, {
          n,
          name,
          message: error,
          retry: retryAllowed(error)
        }].sort((a, b) => a.n - b.n);
      });
    },
    /**
     * "Try again" of one compared column: only that one is asked for, the table stays. While
     * another one or the table is asked for, it waits for its turn.
     */
    retryColumn(n) {
      if (!this.state || !this.comparison.columns[n] || this.retries.includes(n)) {
        return;
      }
      this.retries.push(n);
      if (!this.loading) {
        this.askRetries();
      }
    },
    /** The columns "Try again" was chosen for, one after another. */
    askRetries() {
      const {
        state
      } = this;
      if (!state || this.unmounted || !this.retries.length || !this.queue.request()) {
        return;
      }
      this.loading = true;
      this.columnsOnly = true;
      const abortController = new AbortController();
      this.abortController = abortController;
      const id = this.guard.start();
      const latest = () => this.guard.isLatest(id) && !this.queue.isPending();
      const askNext = () => {
        [this.retrying] = this.retries;
        return this.askColumns(state, this.retries.slice(0, 1), latest, abortController, ms => {
          this.elapsedMs = Math.max(this.elapsedMs || 0, ms);
        }).then(() => {
          this.retries.shift();
          return this.retries.length && latest() ? askNext() : undefined;
        });
      };
      askNext().finally(() => {
        this.retries = [];
        this.retrying = null;
        this.columnsOnly = false;
        if (this.queue.finish()) {
          this.start();
        } else if (this.guard.isLatest(id)) {
          // a setup changed just now stays dimmed until its own table
          this.loading = false;
        }
      });
    },
    /**
     * The trend: only while it is visible, after the table; without comparing one
     * request for the first rows, otherwise one per comparison column. A newer setup makes older
     * answers void; a failing column keeps the other lines.
     */
    loadTrend(key) {
      if (!this.state) {
        return;
      }
      if (this.trendAbort) {
        this.trendAbort.abort();
      }
      const abortController = new AbortController();
      this.trendAbort = abortController;
      this.trendSequence += 1;
      const sequence = this.trendSequence;
      const latest = () => !this.unmounted && trendIsCurrent({
        sequence,
        key
      }, {
        sequence: this.trendSequence,
        definition: this.lastDefinition,
        aborted: abortController.signal.aborted
      });
      const {
        state
      } = this;
      const {
        columns
      } = this.comparison;
      this.trendKey = key;
      this.trendRows = null;
      this.trendError = '';
      this.trendErrors = {};
      this.trendLoading = true;
      this.trendUnit = 'day';
      this.trendMissing = 0;
      this.trendCut = false;
      this.trendChanged = null;
      if (this.archived) {
        this.loadTrendFromArchive(this.archivedId, latest, abortController);
        return;
      }
      let lines = [];
      requestColumns(trendColumns(columns), n => runTrend(state, n === 0 ? null : columns[n], abortController, this.question(`trend${n}`)), latest, (n, rows) => {
        if (rows.length && this.lostFastData(asOfRows(rows))) {
          return;
        }
        this.trendUnit = trendUnitOf(rows);
        lines = mergeTrendLines(lines, rows, n);
        this.trendRows = lines;
      }, (n, e) => {
        if (n === 0) {
          this.trendError = errorText(e);
          // the same setup may be asked again, by switching away and back
          this.trendKey = '';
        } else {
          const line = {
            name: columns[n].title,
            message: columnFailure(errorText(e), columns[n])
          };
          this.trendErrors = Object.assign(Object.assign({}, this.trendErrors), {}, {
            [n]: line
          });
        }
      }).then(() => {
        // every comparison failed: the own line still shows
        if (!latest() || !needsOwnLine(lines, columns)) {
          return undefined;
        }
        const question = this.question('trend0');
        return runTrend(state, columns[0], abortController, question).then(rows => {
          if (latest() && !(rows.length && this.lostFastData(asOfRows(rows)))) {
            this.trendUnit = trendUnitOf(rows);
            lines = withOwnLine(lines, rows);
            this.trendRows = lines;
          }
        }).catch(e => {
          if (latest()) {
            this.trendError = errorText(e);
            this.trendKey = '';
          }
        });
      }).finally(() => {
        if (latest()) {
          this.trendLoading = false;
        }
      });
    },
    /** "Try again" of the trend; the button goes with its box, so the focus goes on. */
    retryTrend() {
      if (this.trendRequestKey) {
        this.focusSetupButton(true);
        this.loadTrend(this.trendRequestKey);
      }
    },
    /** The trend of an archived result: its weeks or months (days up to three) from the archive. */
    loadTrendFromArchive(idSaved, latest, abortController) {
      const {
        sort,
        sortOrder
      } = this.state;
      loadArchivedTrend(idSaved, {
        sort,
        order: sortOrder
      }, abortController).then(trend => {
        if (latest()) {
          this.trendRows = trend.rows;
          this.trendUnit = trend.unit;
          this.trendMissing = trend.missing;
          this.trendCut = trend.cut > 0;
          this.trendChanged = trend.changed;
        }
      }).catch(e => {
        if (latest()) {
          this.trendError = errorText(e);
          this.trendKey = '';
        }
      }).finally(() => {
        if (latest()) {
          this.trendLoading = false;
        }
      });
    },
    /**
     * Every row of the exploration (the largest row limit) for the chart's time lines: the table
     * keeps its limit. On failure the chart stays with the table's rows and its hint.
     */
    loadFullRows(key) {
      if (!this.state) {
        return;
      }
      if (this.fullRowsAbort) {
        this.fullRowsAbort.abort();
      }
      const abortController = new AbortController();
      this.fullRowsAbort = abortController;
      this.fullRowsKey = key;
      this.fullRows = null;
      const all = Object.assign(Object.assign({}, this.state), {}, {
        limit: this.maxRows
      });
      runExploration(all, abortController, this.question('rows')).then(rows => {
        if (!this.unmounted && !abortController.signal.aborted && this.lastDefinition === key && !(rows.length && this.lostFastData(asOfRows(rows)))) {
          this.fullRows = rows;
        }
      }).catch(() => {
        if (this.lastDefinition === key) {
          // the same setup may be asked again later
          this.fullRowsKey = '';
        }
      });
    },
    /** the export: the saved report's for an archived result, all columns while comparing */
    exportUrlFor() {
      if (this.archived) {
        return this.archivedExport;
      }
      if (this.comparing) {
        return this.compareExportUrl;
      }
      return this.exportSource() ? this.liveExportUrl : undefined;
    },
    /** an export has the source of the table shown */
    exportSource() {
      return this.fastData && this.rows && this.rows.length ? followingSource(this.asOf) : '';
    },
    liveExportUrl(format) {
      return this.state ? exportUrl(this.state, format, [], 'live') : '';
    },
    archivedExport(format) {
      return archivedExportUrl(this.archivedId, format);
    },
    compareExportUrl(format) {
      return this.state ? exportUrl(this.state, format, this.comparison.columns, this.exportSource()) : '';
    },
    /**
     * the total row of a new table: from its rows, else from the server. The same table with
     * another sorting or row limit keeps the one it has, unless that is older than the server's own
     * or the table came from another source (or a newer state of the fast data). An open question
     * for it counts by the table it was asked beside: a total newer than its table is no reason to
     * ask again, or the two would never meet
     */
    loadTotal(key) {
      if (!this.state || !this.catalog || !this.rows) {
        return;
      }
      const total = totalFromRows(this.rows, this.state, this.catalog, this.tableCut);
      const newRows = this.rows !== this.totalRows;
      this.totalRows = this.rows;
      const old = newRows && (this.totalState === 'done' && Date.now() >= this.totalUntil || ['done', 'loading'].includes(this.totalState) && this.totalAsOf !== this.asOf);
      if (!total && key === this.totalFor && !old) {
        return;
      }
      const again = key === this.totalFor && this.totalState === 'loading' && this.totalBy === 'user';
      this.dropTotal();
      this.totalFor = key;
      if (total) {
        this.showTotal(total, this.asOf);
      } else {
        this.askTotal(again || this.wanted === 'total' ? 'user' : 'page');
        this.wanted = this.wanted === 'total' ? '' : this.wanted;
      }
    },
    showTotal(total, asOf) {
      this.total = total;
      this.totalAsOf = asOf;
      this.totalState = total ? 'done' : 'idle';
      this.totalUntil = Date.now() + TOTAL_FRESH_MS;
    },
    /** asks for the total at its turn (totalTurn) */
    askTotal(by) {
      this.totalAsk = by;
      this.totalBy = by;
      this.totalAsOf = this.asOf;
      this.totalState = 'loading';
    },
    runTotal() {
      if (!this.state) {
        return;
      }
      const abortController = new AbortController();
      const unlessSlow = this.totalAsk === 'page';
      this.totalAsk = '';
      this.totalAbort = abortController;
      const question = this.question('total');
      runTotals(this.state, unlessSlow, abortController, question).then(({
        figures,
        asOf
      }) => {
        if (this.totalAbort === abortController && !(figures && this.lostFastData(asOf, unlessSlow ? '' : 'total'))) {
          this.showTotal(figures, asOf);
        }
      }).catch(() => {
        if (this.totalAbort === abortController) {
          this.totalState = 'failed';
        }
      });
    },
    /** stops an open request for the total and forgets which setup the total belongs to */
    dropTotal() {
      if (this.totalAbort) {
        this.totalAbort.abort();
      }
      this.totalAbort = null;
      this.totalAsk = '';
      this.totalFor = '';
    },
    /** the exact rest of the shown table, asked by "Calculate" or for the donut */
    calculateOthers() {
      if (!this.state) {
        return;
      }
      const id = this.othersGuard.start();
      this.othersState = 'loading';
      runOthers(this.state, this.question('others')).then(({
        figures,
        asOf
      }) => {
        if (this.othersGuard.isLatest(id) && !(figures && this.lostFastData(asOf, 'others'))) {
          ({
            others: this.others,
            othersState: this.othersState
          } = othersAnswered(figures));
        }
      }).catch(() => {
        if (this.othersGuard.isLatest(id)) {
          this.othersState = 'failed';
        }
      });
    },
    start() {
      if (!this.state || this.unmounted) {
        this.queue.finish();
        return;
      }
      // a new table asks for every column itself, and without a comparison none is left to name
      this.retries = [];
      if (!this.comparing) {
        this.keepBoxFocus(() => {
          this.failed = [];
        });
      }
      // an earlier rest no longer belongs to it, and a pending one is dropped
      this.othersGuard.start();
      this.others = null;
      this.othersState = 'idle';
      const abortController = new AbortController();
      this.abortController = abortController;
      const id = this.guard.start();
      const started = Date.now();
      this.elapsedMs = null;
      const latest = () => this.guard.isLatest(id) && !this.queue.isPending();
      const current = this.state;
      // a setup the archive does not hold runs on its own: the archived view ends now
      if (this.archived && !this.archivedFits) {
        this.leaveArchive();
        this.rows = null;
      }
      let longest = 0;
      const slow = this.slowArchive;
      const archiveAgain = !this.comparing && !!slow && !!this.currentSaved && slow.id === this.currentSaved.id && slow.window === this.windowKey() && this.archivedFits && (slow.until === null || Date.now() < slow.until);
      const calculate = () => {
        if (this.comparing) {
          return this.runCompared(current, latest, abortController, ms => {
            longest = Math.max(longest, ms);
          });
        }
        const question = this.fastData ? {
          source: this.source,
          place: placeOf('table')
        } : null;
        return runExploration(current, abortController, question).then(rows => {
          if (latest()) {
            this.rows = rows;
            this.asOf = asOfRows(rows);
          }
        });
      };
      const linked = this.source === '' && this.opensReport;
      // whether the archive answered in place of the calculation
      let byArchive = false;
      let own;
      if (archiveAgain && slow) {
        own = Promise.reject(new Error(slow.error));
      } else if (linked) {
        // the link of an archived report opens the report's own figures; without them the page
        // calculates as for any other link, and says so beside the link that asks again
        own = this.showArchived(current, latest, abortController, null).then(() => {
          byArchive = true;
        }, e => {
          if (!latest() || abortController.signal.aborted) {
            return undefined;
          }
          // null: the setup is not the saved one any more, nothing was asked
          if (e !== null && this.state) {
            const link = String(external_CoreHome_["MatomoUrl"].parsed.value.fwdeArchived || '');
            this.missedArchive = {
              link,
              message: errorText(e)
            };
            // the same run goes on
            this.lastDefinition = this.definitionOf(this.state);
          }
          return calculate();
        });
      } else {
        own = calculate();
      }
      const request = own.then(() => {
        if (latest() && !byArchive) {
          this.calculatedWindow = this.windowKey();
          this.leaveArchive();
          this.slowArchive = null;
          // a total dropped with its setup stood above that setup's rows until now
          if (this.totalFor === '') {
            this.total = null;
            this.totalState = 'loading';
          }
        }
      }).catch(e => {
        // a period the page refuses, the time limit or a busy server: an archived saved
        // exploration answers from its report (once the saved list is there); if that fails too,
        // the page's own message stays
        const message = errorText(e);
        if (!archiveAnswers(message)) {
          throw e;
        }
        if (latest()) {
          this.offerAfterRefusal(message);
        }
        return this.showArchived(current, latest, abortController, e);
      });
      request.then(() => {
        if (latest()) {
          this.elapsedMs = this.comparing ? longest : Date.now() - started;
        }
      }).catch(e => {
        if (this.guard.isLatest(id) && !this.queue.isPending() && !abortController.signal.aborted) {
          this.keepBoxFocus(() => {
            this.error = errorText(e);
          });
          this.retries = [];
          this.asOf = '';
          this.leaveArchive();
          this.slowArchive = null;
        }
      }).finally(() => {
        if (this.queue.finish()) {
          this.start();
        } else if (this.guard.isLatest(id)) {
          this.loading = false;
          // another exploration was chosen meanwhile
          this.leaveOtherArchive();
          this.askRetries();
          if (this.wanted === 'others') {
            this.wanted = '';
            // the donut may ask for it itself
            this.$nextTick(() => {
              if (this.othersState === 'idle' && this.tableCut && !this.error) {
                this.calculateOthers();
              }
            });
          }
        }
      });
    },
    /** the archived result ends, its trend with it */
    leaveArchive() {
      if (this.archived) {
        this.trendKey = '';
        this.trendRows = null;
      }
      this.archived = null;
    },
    /** the period and segment the page shows, as slowArchive remembers them */
    windowKey() {
      const {
        period,
        date,
        segment
      } = external_CoreHome_["MatomoUrl"].parsed.value;
      return [period, date, segment].map(value => String(value || '')).join('|');
    },
    /**
     * Shows the open saved exploration's archived result, once the saved list is there; rejects
     * with the given error when it has none that fits or the archive cannot be read (with the
     * archive's own error where none is given).
     */
    showArchived(current, latest, abortController, e) {
      return (this.savedListLoad || Promise.resolve()).then(() => {
        const saved = this.currentSaved;
        if (!saved || !this.archivedFits || !latest() || abortController.signal.aborted) {
          throw e;
        }
        const {
          sort,
          sortOrder,
          limit
        } = current;
        const shown = {
          sort,
          order: sortOrder,
          limit
        };
        return loadArchivedExploration(saved.id, shown, abortController).then(result => {
          if (latest()) {
            this.rows = result.rows;
            this.asOf = '';
            // another exploration's archive has a trend of its own
            if (this.archivedId !== saved.id) {
              this.trendKey = '';
            }
            this.archivedId = saved.id;
            this.archived = {
              source: result.source,
              leftOut: result.leftOut || [],
              notes: result.notes || []
            };
            // after a time limit or a busy server the slow live run is not repeated for
            // this period
            const message = errorText(e);
            const busy = message.includes(Object(external_CoreHome_["translate"])('FeinwerkDataExploration_ErrorBusy'));
            this.slowArchive = stoppedByServer(message) ? {
              id: saved.id,
              window: this.windowKey(),
              error: message,
              until: busy ? Date.now() + 60000 : null
            } : null;
          }
        }, missed => {
          throw e === null ? missed : e;
        });
      });
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ExplorationPage.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/ExplorationPage.vue



ExplorationPagevue_type_script_lang_ts.render = render

/* harmony default export */ var ExplorationPage = (ExplorationPagevue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/FunnelPage.vue?vue&type=template&id=323dc240

const FunnelPagevue_type_template_id_323dc240_hoisted_1 = {
  class: "fwde-page"
};
const FunnelPagevue_type_template_id_323dc240_hoisted_2 = {
  key: 2,
  class: "fwde-page__layout"
};
const FunnelPagevue_type_template_id_323dc240_hoisted_3 = {
  class: "fwde-card fwde-sidebar"
};
const FunnelPagevue_type_template_id_323dc240_hoisted_4 = {
  key: 0,
  class: "fwde-section fwde-section--saved"
};
const FunnelPagevue_type_template_id_323dc240_hoisted_5 = {
  class: "fwde-section"
};
const FunnelPagevue_type_template_id_323dc240_hoisted_6 = {
  class: "fwde-section__title"
};
const FunnelPagevue_type_template_id_323dc240_hoisted_7 = {
  class: "fwde-page__content"
};
const FunnelPagevue_type_template_id_323dc240_hoisted_8 = {
  class: "fwde-card fwde-main"
};
const FunnelPagevue_type_template_id_323dc240_hoisted_9 = {
  class: "fwde-card__header"
};
const FunnelPagevue_type_template_id_323dc240_hoisted_10 = {
  class: "fwde-card__heading"
};
const FunnelPagevue_type_template_id_323dc240_hoisted_11 = {
  class: "fwde-card__title"
};
const FunnelPagevue_type_template_id_323dc240_hoisted_12 = {
  key: 0,
  class: "fwde-card__changed"
};
const FunnelPagevue_type_template_id_323dc240_hoisted_13 = {
  class: "fwde-card__body"
};
const FunnelPagevue_type_template_id_323dc240_hoisted_14 = {
  key: 5,
  class: "fwde-funnel__hint"
};
const FunnelPagevue_type_template_id_323dc240_hoisted_15 = {
  key: 6,
  class: "pk-emptyDataTable"
};
function FunnelPagevue_type_template_id_323dc240_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_ActivityIndicator = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("ActivityIndicator");
  const _component_Alert = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("Alert");
  const _component_SavedPicker = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SavedPicker");
  const _component_StepEditor = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("StepEditor");
  const _component_ExplorationToolbar = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("ExplorationToolbar");
  const _component_SaveDialog = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SaveDialog");
  const _component_FunnelResult = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("FunnelResult");
  const _component_FeedbackBar = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("FeedbackBar");
  const _component_PromoLine = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("PromoLine");
  const _component_PremiumBanner = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("PremiumBanner");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", FunnelPagevue_type_template_id_323dc240_hoisted_1, [!_ctx.steps && !_ctx.loadError ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_ActivityIndicator, {
    key: 0,
    loading: true
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.loadError ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 1,
    severity: "danger"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.loadError), 1)]),
    _: 1
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.steps ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", FunnelPagevue_type_template_id_323dc240_hoisted_2, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("aside", FunnelPagevue_type_template_id_323dc240_hoisted_3, [_ctx.savedLoaded ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("section", FunnelPagevue_type_template_id_323dc240_hoisted_4, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_SavedPicker, {
    saved: _ctx.saved,
    current: _ctx.currentSaved,
    login: _ctx.login,
    "can-copy": _ctx.canCopy,
    onOpen: _ctx.openSaved,
    onDeleted: _cache[0] || (_cache[0] = $event => _ctx.loadSavedList())
  }, null, 8, ["saved", "current", "login", "can-copy", "onOpen"])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("section", FunnelPagevue_type_template_id_323dc240_hoisted_5, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("h3", FunnelPagevue_type_template_id_323dc240_hoisted_6, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FunnelSteps')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_StepEditor, {
    steps: _ctx.steps,
    goals: _ctx.goals,
    "max-steps": _ctx.maxSteps,
    onUpdate: _ctx.update
  }, null, 8, ["steps", "goals", "max-steps", "onUpdate"])])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", FunnelPagevue_type_template_id_323dc240_hoisted_7, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("section", FunnelPagevue_type_template_id_323dc240_hoisted_8, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("header", FunnelPagevue_type_template_id_323dc240_hoisted_9, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", FunnelPagevue_type_template_id_323dc240_hoisted_10, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("h2", FunnelPagevue_type_template_id_323dc240_hoisted_11, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.title), 1), _ctx.savedChanged ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", FunnelPagevue_type_template_id_323dc240_hoisted_12, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SavedChanged')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_ExplorationToolbar, {
    class: "fwde-card__actions",
    "export-url-for": _ctx.complete ? _ctx.exportUrlFor : undefined
  }, null, 8, ["export-url-for"]), _ctx.savedLoaded && _ctx.complete ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_SaveDialog, {
    key: 0,
    class: "fwde-card__save",
    current: _ctx.currentSaved,
    "suggested-name": _ctx.suggestedName,
    "can-share": _ctx.canShare,
    busy: _ctx.saveBusy,
    error: _ctx.saveError,
    onOpen: _cache[1] || (_cache[1] = $event => _ctx.saveError = ''),
    onSave: _ctx.saveFunnel,
    onDelete: _ctx.deleteCurrent
  }, null, 8, ["current", "suggested-name", "can-share", "busy", "error", "onSave", "onDelete"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", FunnelPagevue_type_template_id_323dc240_hoisted_13, [_ctx.showRawDataWarning ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 0,
    severity: "warning"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_RawDataWarning', _ctx.rawDataFrom)) + " ", 1), _ctx.rawDataRange ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 0,
      type: "button",
      class: "fwde-alert-link",
      onClick: _cache[2] || (_cache[2] = $event => _ctx.showFrom(_ctx.rawDataRange))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_ShowFromFirstCompleteDay')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]),
    _: 1
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.largePeriodHint ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 1,
    severity: "warning"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.largePeriodHint), 1)]),
    _: 1
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.error ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 2,
    severity: "danger"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.error) + " ", 1), _ctx.canRetry ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 0,
      type: "button",
      class: "fwde-alert-link fwde-retry",
      onClick: _cache[3] || (_cache[3] = (...args) => _ctx.run && _ctx.run(...args))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_TryAgain')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]),
    _: 1
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.slowHint ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 3,
    severity: "info"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.slowHint), 1)]),
    _: 1
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.suggestedPeriod ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 4,
    severity: "info"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [_ctx.suggestedPeriod.date ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 0
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_SmallerPeriodHint')) + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwde-alert-link fwde-suggested-period",
      onClick: _cache[4] || (_cache[4] = $event => _ctx.showFrom(_ctx.suggestedPeriod.date))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.suggestedPeriodLabel), 1)], 64)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 1
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.noSmallerPeriodKey)), 1)], 64))]),
    _: 1
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), !_ctx.complete ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", FunnelPagevue_type_template_id_323dc240_hoisted_14, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FunnelNoSteps')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_ActivityIndicator, {
    loading: _ctx.loading,
    "loading-message": _ctx.translate('FeinwerkDataExploration_LoadingExploration')
  }, null, 8, ["loading", "loading-message"]), _ctx.complete && !_ctx.loading && !_ctx.error && _ctx.rows && _ctx.isEmpty ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", FunnelPagevue_type_template_id_323dc240_hoisted_15, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('CoreHome_ThereIsNoDataForThisReport')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.complete && !_ctx.error && _ctx.rows && !_ctx.isEmpty ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_FunnelResult, {
    key: 7,
    rows: _ctx.rows,
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
      'fwde-main__stale': _ctx.loading
    })
  }, null, 8, ["rows", "class"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.complete && !_ctx.error && _ctx.rows ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_FeedbackBar, {
    key: 8,
    "id-site": _ctx.idSite,
    topic: "funnel",
    question: _ctx.translate('FeinwerkDataExploration_FeedbackQuestion_funnel'),
    feedback: _ctx.feedback
  }, null, 8, ["id-site", "question", "feedback"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.complete && !_ctx.error && _ctx.rows ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_PromoLine, {
    key: 9,
    promo: _ctx.promo,
    "dismiss-label": _ctx.translate('FeinwerkDataExploration_PromoDismiss')
  }, null, 8, ["promo", "dismiss-label"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_PremiumBanner, {
    premium: _ctx.premium,
    label: _ctx.translate('FeinwerkDataExploration_PremiumLabel'),
    "more-label": _ctx.translate('FeinwerkDataExploration_PremiumMore'),
    "dismiss-label": _ctx.translate('FeinwerkDataExploration_PremiumDismiss')
  }, null, 8, ["premium", "label", "more-label", "dismiss-label"])])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FunnelPage.vue?vue&type=template&id=323dc240

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/StepEditor.vue?vue&type=template&id=e7f4b98a

const StepEditorvue_type_template_id_e7f4b98a_hoisted_1 = {
  class: "fwde-steps"
};
const StepEditorvue_type_template_id_e7f4b98a_hoisted_2 = {
  class: "fwde-steps__list"
};
const StepEditorvue_type_template_id_e7f4b98a_hoisted_3 = {
  class: "fwde-step__number",
  "aria-hidden": "true"
};
const StepEditorvue_type_template_id_e7f4b98a_hoisted_4 = {
  class: "fwde-step__fields"
};
const StepEditorvue_type_template_id_e7f4b98a_hoisted_5 = ["value", "aria-label", "onChange"];
const StepEditorvue_type_template_id_e7f4b98a_hoisted_6 = ["value"];
const StepEditorvue_type_template_id_e7f4b98a_hoisted_7 = ["value", "aria-label", "onChange"];
const StepEditorvue_type_template_id_e7f4b98a_hoisted_8 = ["value"];
const StepEditorvue_type_template_id_e7f4b98a_hoisted_9 = ["value", "maxlength", "aria-label", "onInput"];
const StepEditorvue_type_template_id_e7f4b98a_hoisted_10 = ["value", "aria-label", "onChange"];
const StepEditorvue_type_template_id_e7f4b98a_hoisted_11 = {
  value: ""
};
const StepEditorvue_type_template_id_e7f4b98a_hoisted_12 = ["value"];
const StepEditorvue_type_template_id_e7f4b98a_hoisted_13 = ["disabled", "title", "aria-label", "onClick"];
const StepEditorvue_type_template_id_e7f4b98a_hoisted_14 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-close",
  "aria-hidden": "true"
}, null, -1);
const StepEditorvue_type_template_id_e7f4b98a_hoisted_15 = [StepEditorvue_type_template_id_e7f4b98a_hoisted_14];
const StepEditorvue_type_template_id_e7f4b98a_hoisted_16 = {
  class: "fwde-steps__add"
};
const StepEditorvue_type_template_id_e7f4b98a_hoisted_17 = ["disabled"];
const StepEditorvue_type_template_id_e7f4b98a_hoisted_18 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-add",
  "aria-hidden": "true"
}, null, -1);
const StepEditorvue_type_template_id_e7f4b98a_hoisted_19 = {
  key: 0,
  class: "fwde-steps__limit"
};
function StepEditorvue_type_template_id_e7f4b98a_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", StepEditorvue_type_template_id_e7f4b98a_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("ol", StepEditorvue_type_template_id_e7f4b98a_hoisted_2, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.local, (step, i) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
      key: i,
      class: "fwde-step"
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", StepEditorvue_type_template_id_e7f4b98a_hoisted_3, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(i + 1), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", StepEditorvue_type_template_id_e7f4b98a_hoisted_4, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("select", {
      class: "browser-default fwde-select fwde-step__type",
      value: step.type,
      "aria-label": _ctx.translate('FeinwerkDataExploration_FunnelStepType', String(i + 1)),
      onChange: $event => _ctx.setType(i, $event)
    }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.types, type => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("option", {
        key: type,
        value: type
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.typeKey(type))), 9, StepEditorvue_type_template_id_e7f4b98a_hoisted_6);
    }), 128))], 40, StepEditorvue_type_template_id_e7f4b98a_hoisted_5), !_ctx.isGoalType(step.type) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("select", {
      key: 0,
      class: "browser-default fwde-select fwde-step__operator",
      value: step.operator,
      "aria-label": _ctx.translate('FeinwerkDataExploration_FilterCondition'),
      onChange: $event => _ctx.setOperator(i, $event)
    }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.operators(step), operator => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("option", {
        key: operator,
        value: operator
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.operatorKey(operator))), 9, StepEditorvue_type_template_id_e7f4b98a_hoisted_8);
    }), 128))], 40, StepEditorvue_type_template_id_e7f4b98a_hoisted_7)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), !_ctx.isGoalType(step.type) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("input", {
      key: 1,
      type: "text",
      class: "browser-default fwde-input fwde-step__value",
      value: step.value,
      maxlength: _ctx.maxText,
      "aria-label": _ctx.translate('FeinwerkDataExploration_FilterValue'),
      onInput: $event => _ctx.setValue(i, $event)
    }, null, 40, StepEditorvue_type_template_id_e7f4b98a_hoisted_9)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), step.type === 'goal' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("select", {
      key: 2,
      class: "browser-default fwde-select fwde-step__goal",
      value: step.idGoal === null ? '' : String(step.idGoal),
      "aria-label": _ctx.translate('FeinwerkDataExploration_FunnelTypeGoal'),
      onChange: $event => _ctx.setGoal(i, $event)
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("option", StepEditorvue_type_template_id_e7f4b98a_hoisted_11, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FunnelChooseGoal')), 1), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.goals, goal => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("option", {
        key: goal.id,
        value: String(goal.id)
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(goal.name), 9, StepEditorvue_type_template_id_e7f4b98a_hoisted_12);
    }), 128))], 40, StepEditorvue_type_template_id_e7f4b98a_hoisted_10)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwde-icon-button fwde-step__remove",
      disabled: _ctx.local.length <= 2,
      title: _ctx.translate('FeinwerkDataExploration_FunnelRemoveStep'),
      "aria-label": _ctx.translate('FeinwerkDataExploration_FunnelRemoveStep'),
      onClick: $event => _ctx.remove(i)
    }, StepEditorvue_type_template_id_e7f4b98a_hoisted_15, 8, StepEditorvue_type_template_id_e7f4b98a_hoisted_13)]);
  }), 128))]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", StepEditorvue_type_template_id_e7f4b98a_hoisted_16, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwde-button fwde-steps__add-button",
    disabled: _ctx.local.length >= _ctx.maxSteps,
    onClick: _cache[0] || (_cache[0] = (...args) => _ctx.add && _ctx.add(...args))
  }, [StepEditorvue_type_template_id_e7f4b98a_hoisted_18, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FunnelAddStep')), 1)], 8, StepEditorvue_type_template_id_e7f4b98a_hoisted_17), _ctx.local.length >= _ctx.maxSteps ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", StepEditorvue_type_template_id_e7f4b98a_hoisted_19, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FunnelMaxSteps', String(_ctx.maxSteps))), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/StepEditor.vue?vue&type=template&id=e7f4b98a

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/StepEditor.vue?vue&type=script&lang=ts



/** As the filter editor: the page follows the typed text after this pause. */
const TYPING_PAUSE_MS = 600;
/** Translation keys, written out so the translations test finds them. */
const TYPE_KEYS = {
  pageUrl: 'FeinwerkDataExploration_FunnelTypePageUrl',
  pageTitle: 'FeinwerkDataExploration_FunnelTypePageTitle',
  eventCategory: 'FeinwerkDataExploration_FunnelTypeEventCategory',
  eventAction: 'FeinwerkDataExploration_FunnelTypeEventAction',
  eventName: 'FeinwerkDataExploration_FunnelTypeEventName',
  siteSearch: 'FeinwerkDataExploration_FunnelTypeSiteSearch',
  download: 'FeinwerkDataExploration_FunnelTypeDownload',
  outlink: 'FeinwerkDataExploration_FunnelTypeOutlink',
  goal: 'FeinwerkDataExploration_FunnelTypeGoal',
  anyGoal: 'FeinwerkDataExploration_FunnelTypeAnyGoal'
};
const StepEditorvue_type_script_lang_ts_OPERATOR_KEYS = {
  contains: 'FeinwerkDataExploration_OperatorContains',
  equals: 'FeinwerkDataExploration_OperatorEquals',
  startsWith: 'FeinwerkDataExploration_OperatorStartsWith'
};
/* harmony default export */ var StepEditorvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    steps: {
      type: Array,
      required: true
    },
    goals: {
      type: Array,
      default: () => []
    },
    maxSteps: {
      type: Number,
      required: true
    }
  },
  emits: ['update'],
  data() {
    return {
      maxText: MAX_STEP_TEXT,
      /** the steps as edited: typing changes them at once and the page after a pause */
      local: this.steps.map(s => Object.assign({}, s)),
      timer: 0,
      typing: false
    };
  },
  watch: {
    steps(steps) {
      // a link, the back button or a saved funnel; while typing the field keeps what is typed
      if (!this.typing) {
        this.local = steps.map(s => Object.assign({}, s));
      }
    }
  },
  beforeUnmount() {
    window.clearTimeout(this.timer);
  },
  computed: {
    /** goal steps only where the website has goals */
    types() {
      return STEP_TYPES.filter(type => type !== 'goal' || this.goals.length > 0);
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    isGoalType: isGoalType,
    typeKey(type) {
      return TYPE_KEYS[type];
    },
    operatorKey(operator) {
      return StepEditorvue_type_script_lang_ts_OPERATOR_KEYS[operator];
    },
    operators(step) {
      return OPERATORS_BY_TYPE[step.type] || [];
    },
    /** a choice or a button: the page gets the steps at once (with any text still pending) */
    emitWith(index, step) {
      this.emitNow(this.local.map((s, i) => i === index ? step : s));
    },
    emitNow(steps) {
      window.clearTimeout(this.timer);
      this.typing = false;
      this.local = steps;
      this.$emit('update', steps);
    },
    setType(index, event) {
      const type = event.target.value;
      this.emitWith(index, withType(this.local[index], type));
    },
    setOperator(index, event) {
      const operator = event.target.value;
      this.emitWith(index, Object.assign(Object.assign({}, this.local[index]), {}, {
        operator
      }));
    },
    /** typing: one update after a pause, so a key is neither a history entry nor a query */
    setValue(index, event) {
      const {
        value
      } = event.target;
      this.local = this.local.map((s, i) => i === index ? Object.assign(Object.assign({}, s), {}, {
        value
      }) : s);
      this.typing = true;
      window.clearTimeout(this.timer);
      this.timer = window.setTimeout(() => this.emitNow(this.local), TYPING_PAUSE_MS);
    },
    setGoal(index, event) {
      const {
        value
      } = event.target;
      this.emitWith(index, Object.assign(Object.assign({}, this.local[index]), {}, {
        idGoal: value === '' ? null : Number(value)
      }));
    },
    add() {
      if (this.local.length < this.maxSteps) {
        this.emitNow([...this.local, emptyStep()]);
      }
    },
    remove(index) {
      if (this.local.length > 2) {
        this.emitNow(this.local.filter((s, i) => i !== index));
      }
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/StepEditor.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/StepEditor.vue



StepEditorvue_type_script_lang_ts.render = StepEditorvue_type_template_id_e7f4b98a_render

/* harmony default export */ var StepEditor = (StepEditorvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/FunnelResult.vue?vue&type=template&id=710f493a

const FunnelResultvue_type_template_id_710f493a_hoisted_1 = {
  class: "fwde-funnel"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_2 = {
  class: "fwde-funnel__bars"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_3 = {
  class: "fwde-funnel__head"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_4 = {
  class: "fwde-funnel__number"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_5 = {
  class: "fwde-funnel__label"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_6 = {
  class: "fwde-funnel__visits"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_7 = {
  class: "fwde-funnel__share"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_8 = {
  class: "fwde-funnel__track",
  "aria-hidden": "true"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_9 = {
  key: 0,
  class: "fwde-funnel__dropoffs"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_10 = {
  class: "fwde-table"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_11 = {
  class: "fwde-table__scroller"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_12 = {
  class: "dataTable fwde-table__table fwde-funnel__table"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_13 = {
  class: "fwde-table__number"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_14 = {
  class: "label"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_15 = {
  class: "fwde-table__number"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_16 = {
  class: "fwde-table__number"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_17 = {
  class: "fwde-table__number"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_18 = {
  class: "fwde-table__number"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_19 = {
  class: "fwde-table__number"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_20 = {
  class: "fwde-table__label"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_21 = {
  class: "fwde-table__number"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_22 = {
  class: "fwde-table__number"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_23 = {
  class: "fwde-table__number"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_24 = {
  class: "fwde-table__number"
};
const FunnelResultvue_type_template_id_710f493a_hoisted_25 = {
  key: 0,
  class: "fwde-funnel__total"
};
function FunnelResultvue_type_template_id_710f493a_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", FunnelResultvue_type_template_id_710f493a_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("ol", FunnelResultvue_type_template_id_710f493a_hoisted_2, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.rows, row => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
      key: row.step,
      class: "fwde-funnel__step"
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", FunnelResultvue_type_template_id_710f493a_hoisted_3, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", FunnelResultvue_type_template_id_710f493a_hoisted_4, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(row.step), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", FunnelResultvue_type_template_id_710f493a_hoisted_5, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(row.label), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", FunnelResultvue_type_template_id_710f493a_hoisted_6, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.number(row.nb_visits)), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", FunnelResultvue_type_template_id_710f493a_hoisted_7, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.percent(row.share_of_start)), 1)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", FunnelResultvue_type_template_id_710f493a_hoisted_8, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", {
      class: "fwde-funnel__bar",
      style: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeStyle"])({
        width: `${_ctx.barPercent(row)}%`
      })
    }, null, 4)]), row.step > 1 && row.nb_dropoffs > 0 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", FunnelResultvue_type_template_id_710f493a_hoisted_9, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FunnelDropoffs', _ctx.number(row.nb_dropoffs))), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
  }), 128))]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", FunnelResultvue_type_template_id_710f493a_hoisted_10, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", FunnelResultvue_type_template_id_710f493a_hoisted_11, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("table", FunnelResultvue_type_template_id_710f493a_hoisted_12, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("thead", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("tr", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", FunnelResultvue_type_template_id_710f493a_hoisted_13, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FunnelColumnStep')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", FunnelResultvue_type_template_id_710f493a_hoisted_14, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FunnelColumnCondition')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", FunnelResultvue_type_template_id_710f493a_hoisted_15, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('General_ColumnNbVisits')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", FunnelResultvue_type_template_id_710f493a_hoisted_16, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FunnelColumnShareOfStart')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", FunnelResultvue_type_template_id_710f493a_hoisted_17, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FunnelColumnShareOfPrevious')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", FunnelResultvue_type_template_id_710f493a_hoisted_18, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FunnelColumnDropoffs')), 1)])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("tbody", null, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.rows, row => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("tr", {
      key: row.step
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", FunnelResultvue_type_template_id_710f493a_hoisted_19, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(row.step), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", FunnelResultvue_type_template_id_710f493a_hoisted_20, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(row.label), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", FunnelResultvue_type_template_id_710f493a_hoisted_21, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.number(row.nb_visits)), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", FunnelResultvue_type_template_id_710f493a_hoisted_22, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.percent(row.share_of_start)), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", FunnelResultvue_type_template_id_710f493a_hoisted_23, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.percent(row.share_of_previous)), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", FunnelResultvue_type_template_id_710f493a_hoisted_24, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.number(row.nb_dropoffs)), 1)]);
  }), 128))])])])]), _ctx.total !== null ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", FunnelResultvue_type_template_id_710f493a_hoisted_25, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_FunnelTotal', _ctx.percent(_ctx.total), String(_ctx.rows.length))), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FunnelResult.vue?vue&type=template&id=710f493a

// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/funnelResult.ts
/** The share of step 1 that reached the last step, null when step 1 has no visits. */
function totalRate(rows) {
  if (!rows.length || rows[0].nb_visits <= 0) {
    return null;
  }
  return rows[rows.length - 1].share_of_start;
}
/** The width of a step's bar: its share of step 1, within 0 to 100. */
function barPercent(row) {
  return Math.max(0, Math.min(100, row.share_of_start));
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/FunnelResult.vue?vue&type=script&lang=ts



/* harmony default export */ var FunnelResultvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    rows: {
      type: Array,
      required: true
    }
  },
  computed: {
    total() {
      return totalRate(this.rows);
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    barPercent: barPercent,
    number(value) {
      return external_CoreHome_["NumberFormatter"].formatNumber(value, 0, 0);
    },
    percent(value) {
      return external_CoreHome_["NumberFormatter"].formatPercent(value, 1, 0);
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FunnelResult.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FunnelResult.vue



FunnelResultvue_type_script_lang_ts.render = FunnelResultvue_type_template_id_710f493a_render

/* harmony default export */ var FunnelResult = (FunnelResultvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/FunnelPage.vue?vue&type=script&lang=ts


















/**
 * The funnel page: steps in the hash parameter fwdeSteps, so a link, the back button and
 * Matomo's period selector and segment editor drive it as they drive the free-form table.
 */
/* harmony default export */ var FunnelPagevue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  inheritAttrs: false,
  components: {
    ActivityIndicator: external_CoreHome_["ActivityIndicator"],
    Alert: external_CoreHome_["Alert"],
    StepEditor: StepEditor,
    FunnelResult: FunnelResult,
    ExplorationToolbar: ExplorationToolbar,
    SavedPicker: SavedPicker,
    SaveDialog: SaveDialog,
    FeedbackBar: FeedbackBar,
    PromoLine: PromoLine,
    PremiumBanner: PremiumBanner
  },
  props: {
    idSite: {
      type: Number,
      required: true
    },
    maxSteps: {
      type: Number,
      required: true
    },
    rawDataFrom: {
      type: String,
      default: null
    },
    canShare: {
      type: Boolean,
      default: false
    },
    canCopy: {
      type: Boolean,
      default: false
    },
    promo: {
      type: Object,
      default: null
    },
    /** the premium banner below the result (PremiumPromo); null: none, the tip line may show */
    premium: {
      type: Object,
      default: null
    },
    feedback: {
      type: Object,
      default: () => ({
        enabled: false,
        supportUrl: '',
        version: ''
      })
    }
  },
  data() {
    return {
      saved: [],
      savedLoaded: false,
      saveBusy: false,
      saveError: '',
      goals: [],
      steps: null,
      rows: null,
      loading: false,
      error: '',
      loadError: '',
      lastDefinition: '',
      periodVisits: null,
      elapsedMs: null,
      suggestedPeriod: null,
      runTimer: 0,
      abortController: null,
      guard: createRequestGuard(),
      queue: createRunQueue(),
      unmounted: false
    };
  },
  created() {
    this.loadSavedList(true);
    loadGoals().then(goals => {
      this.goals = goals;
      this.readState();
    }).catch(e => {
      this.loadError = errorText(e);
    });
    // warnings only: without them the page works as before
    loadPeriodVisits().then(periodVisits => {
      this.periodVisits = periodVisits;
      this.offerSmallerPeriod(false);
    }).catch(() => {
      this.offerSmallerPeriod(true);
    });
  },
  beforeUnmount() {
    this.unmounted = true;
    window.clearTimeout(this.runTimer);
    if (this.abortController) {
      this.abortController.abort();
    }
  },
  computed: {
    hashState() {
      var _MatomoUrl$hashParsed;
      return String((_MatomoUrl$hashParsed = external_CoreHome_["MatomoUrl"].hashParsed.value.fwdeSteps) !== null && _MatomoUrl$hashParsed !== void 0 ? _MatomoUrl$hashParsed : '');
    },
    complete() {
      return !!this.steps && canRun(this.steps);
    },
    isEmpty() {
      return !this.rows || !this.rows.length || this.rows[0].nb_visits === 0;
    },
    currentSaved() {
      return findSaved(this.saved, String(external_CoreHome_["MatomoUrl"].parsed.value.fwdeSaved || ''), 'funnel');
    },
    title() {
      return this.currentSaved ? this.currentSaved.name : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_Funnel');
    },
    /** The page shows other steps or another segment than the open saved funnel. */
    savedChanged() {
      const current = this.currentSaved;
      if (!current || !this.steps || savedKind(current) !== 'funnel') {
        return false;
      }
      return funnelDiffersFromSaved(current, toStepsParam(this.steps), String(external_CoreHome_["MatomoUrl"].parsed.value.segment || ''), this.goals.map(g => g.id), this.maxSteps);
    },
    /** e.g. "/products > /cart > Order", the name a new saved funnel is offered */
    suggestedName() {
      const short = step => {
        if (step.type === 'anyGoal') {
          return Object(external_CoreHome_["translate"])('FeinwerkDataExploration_FunnelTypeAnyGoal');
        }
        if (step.type === 'goal') {
          const goal = this.goals.find(g => g.id === step.idGoal);
          return goal ? goal.name : '';
        }
        return step.value.trim();
      };
      return (this.steps || []).map(short).join(' > ').slice(0, 100);
    },
    login() {
      const {
        piwik
      } = window;
      return String(piwik && piwik.userLogin || '');
    },
    largePeriodHint() {
      return largePeriodHint(this.periodVisits);
    },
    slowHint() {
      return slowHint(this.elapsedMs, this.periodVisits, this.loading, this.error);
    },
    suggestedPeriodLabel() {
      var _this$suggestedPeriod;
      return suggestedPeriodLabel(((_this$suggestedPeriod = this.suggestedPeriod) === null || _this$suggestedPeriod === void 0 ? void 0 : _this$suggestedPeriod.days) || 0);
    },
    canRetry() {
      return retryAllowed(this.error);
    },
    noSmallerPeriodKey() {
      return noSmallerPeriodKeyForUser();
    },
    rawDataRange() {
      return rawDataRange(this.rawDataFrom);
    },
    showRawDataWarning() {
      return showsRawDataWarning(this.rawDataFrom);
    }
  },
  watch: {
    hashState() {
      // back/forward or a pasted link changed the steps
      this.readState();
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    exportUrlFor(format) {
      return funnelExportUrl(this.steps || [], format);
    },
    readState() {
      const goalIds = this.goals.map(g => g.id);
      const steps = parseSteps(external_CoreHome_["MatomoUrl"].parsed.value.fwdeSteps, goalIds, this.maxSteps);
      this.steps = steps;
      if (!canRun(steps)) {
        window.clearTimeout(this.runTimer);
        this.lastDefinition = '';
        this.loading = false;
        return;
      }
      const definition = JSON.stringify(toFunnelDefinition(steps));
      if (definition !== this.lastDefinition) {
        const first = this.lastDefinition === '' && this.rows === null;
        this.lastDefinition = definition;
        // a short pause, so typing starts one request; the result is dimmed meanwhile
        window.clearTimeout(this.runTimer);
        if (first) {
          this.run();
        } else {
          this.loading = true;
          this.runTimer = window.setTimeout(() => this.run(), RUN_DELAY_MS);
        }
      }
    },
    update(steps) {
      external_CoreHome_["MatomoUrl"].updateHash(Object.assign(Object.assign({}, external_CoreHome_["MatomoUrl"].hashParsed.value), {}, {
        fwdeSteps: toStepsParam(steps)
      }));
    },
    /** Asks for the most recent days that fit when the period is too large or too long. */
    offerSmallerPeriod(countFailed) {
      if (!needsSmallerPeriod(this.periodVisits, countFailed)) {
        return;
      }
      loadSuggestedPeriod().then(suggestion => {
        this.suggestedPeriod = suggestion || {};
      }).catch(() => undefined);
    },
    showFrom(range) {
      external_CoreHome_["MatomoUrl"].updateHash(Object.assign(Object.assign({}, external_CoreHome_["MatomoUrl"].hashParsed.value), {}, {
        period: 'range',
        date: range
      }));
    },
    /**
     * The saved explorations of both kinds; without them the page works as before.
     *
     * @param openFromLink a link that names only a saved funnel (a bookmark) opens its steps
     */
    loadSavedList(openFromLink = false) {
      return loadSaved().then(list => {
        this.saved = list;
        this.savedLoaded = true;
        const linked = this.currentSaved;
        if (openFromLink && linked && linkNamesOnlySaved(external_CoreHome_["MatomoUrl"].hashParsed.value)) {
          this.openSaved(linked);
        }
      }).catch(() => undefined);
    },
    /** Opens a saved exploration on its page (a table opens the table page), or a new funnel. */
    openSaved(saved) {
      const hash = Object.assign({}, external_CoreHome_["MatomoUrl"].hashParsed.value);
      if (saved) {
        external_CoreHome_["MatomoUrl"].updateHash(Object.assign(Object.assign({}, hash), savedHashParams(saved)));
        return;
      }
      STATE_KEYS.forEach(key => {
        hash[key] = '';
      });
      external_CoreHome_["MatomoUrl"].updateHash(Object.assign(Object.assign({}, hash), {}, {
        fwdeSaved: ''
      }));
    },
    saveFunnel(event) {
      if (!this.steps) {
        return;
      }
      const fields = {
        name: event.name,
        state: stateToSave({
          fwdeSteps: toStepsParam(this.steps)
        }, 'funnel'),
        segment: String(external_CoreHome_["MatomoUrl"].parsed.value.segment || ''),
        shared: event.shared
      };
      const current = this.currentSaved;
      const request = current && current.canEdit && !event.asNew && savedKind(current) === 'funnel' ? updateSaved(current.id, fields).then(() => current.id) : addSaved(fields).then(result => Number(result.id));
      this.saveBusy = true;
      this.saveError = '';
      request.then(id => this.loadSavedList().then(() => {
        external_CoreHome_["MatomoUrl"].updateHash(Object.assign(Object.assign({}, external_CoreHome_["MatomoUrl"].hashParsed.value), {}, {
          fwdeSaved: String(id)
        }));
      })).catch(e => {
        this.saveError = errorText(e);
      }).finally(() => {
        this.saveBusy = false;
      });
    },
    deleteCurrent() {
      const current = this.currentSaved;
      if (!current) {
        return;
      }
      this.saveBusy = true;
      this.saveError = '';
      deleteSaved(current.id).then(() => this.loadSavedList()).then(() => {
        external_CoreHome_["MatomoUrl"].updateHash(Object.assign(Object.assign({}, external_CoreHome_["MatomoUrl"].hashParsed.value), {}, {
          fwdeSaved: ''
        }));
      }).catch(e => {
        this.saveError = errorText(e);
      }).finally(() => {
        this.saveBusy = false;
      });
    },
    run() {
      if (!this.steps || !canRun(this.steps)) {
        return;
      }
      this.loading = true;
      this.error = '';
      // one funnel at a time: a change while one runs starts when it ends (see runQueue)
      if (this.queue.request()) {
        this.start();
      }
    },
    start() {
      if (!this.steps || this.unmounted) {
        this.queue.finish();
        return;
      }
      const abortController = new AbortController();
      this.abortController = abortController;
      const id = this.guard.start();
      const started = Date.now();
      this.elapsedMs = null;
      runFunnel(this.steps, abortController).then(rows => {
        if (this.guard.isLatest(id) && !this.queue.isPending()) {
          this.rows = rows;
          this.elapsedMs = Date.now() - started;
        }
      }).catch(e => {
        if (this.guard.isLatest(id) && !this.queue.isPending() && !abortController.signal.aborted) {
          this.error = errorText(e);
        }
      }).finally(() => {
        if (this.queue.finish()) {
          this.start();
        } else if (this.guard.isLatest(id)) {
          this.loading = false;
        }
      });
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FunnelPage.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/FunnelPage.vue



FunnelPagevue_type_script_lang_ts.render = FunnelPagevue_type_template_id_323dc240_render

/* harmony default export */ var FunnelPage = (FunnelPagevue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/SavedReportFooter.vue?vue&type=template&id=7c6ffd37

const SavedReportFootervue_type_template_id_7c6ffd37_hoisted_1 = {
  key: 0,
  class: "fwde-page fwde-saved-footer"
};
const SavedReportFootervue_type_template_id_7c6ffd37_hoisted_2 = ["href"];
function SavedReportFootervue_type_template_id_7c6ffd37_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_FeedbackBar = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("FeedbackBar");
  const _component_PromoLine = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("PromoLine");
  return !_ctx.embedded ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", SavedReportFootervue_type_template_id_7c6ffd37_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
    class: "fwde-saved-footer__open",
    href: _ctx.exploreUrl
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_OpenInExploration')), 9, SavedReportFootervue_type_template_id_7c6ffd37_hoisted_2), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_FeedbackBar, {
    "id-site": _ctx.idSite,
    topic: "saved_report",
    question: _ctx.translate('FeinwerkDataExploration_FeedbackQuestion_saved_report'),
    feedback: _ctx.shownFeedback
  }, null, 8, ["id-site", "question", "feedback"]), _ctx.placed && !_ctx.inDashboard ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_PromoLine, {
    key: 0,
    promo: _ctx.promo,
    "dismiss-label": _ctx.translate('FeinwerkDataExploration_PromoDismiss')
  }, null, 8, ["promo", "dismiss-label"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SavedReportFooter.vue?vue&type=template&id=7c6ffd37

// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/embed.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/**
 * Whether the page itself is an embed (Widgetize, disableLink=1), seen by the website's own
 * viewers: then no feedback question and no link into Matomo (both are for Matomo's users).
 * The server checks its request too (Widgets/WidgetProps::isEmbedded), but Matomo loads
 * the widgets of an embedded container or dashboard with their own module, so only the page's
 * address tells.
 */
function embeddedPage(search) {
  const params = new URLSearchParams(search);
  return (params.get('module') || '').trim() === 'Widgetize' || params.get('disableLink') === '1';
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/SavedReportFooter.vue?vue&type=script&lang=ts





/**
 * The footer under a saved exploration's report, on its menu page and
 * in its dashboard widget: "Open in exploration", the feedback line and,
 * on the menu page for admins, the tip line; nothing in an embed.
 */
/* harmony default export */ var SavedReportFootervue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    FeedbackBar: FeedbackBar,
    PromoLine: PromoLine
  },
  props: {
    idSite: {
      type: Number,
      required: true
    },
    /** the free-form table with the saved exploration, same website and period */
    exploreUrl: {
      type: String,
      required: true
    },
    feedback: {
      type: Object,
      default: () => ({
        enabled: false,
        supportUrl: '',
        version: ''
      })
    },
    /** the tip line, for admins and super users only (Promo\PromoLine::current) */
    promo: {
      type: Object,
      default: null
    }
  },
  data() {
    // an embed (Widgetize) shows no footer: its request does not say so, the page's address does
    // placed: whether mounted() has looked where the footer sits; the kit's
    // promo.js claims the page's one notice as soon as a tip line enters the
    // page, so the line waits for that look and a dashboard widget never gets one
    return {
      embedded: embeddedPage(window.location.search),
      inDashboard: false,
      placed: false
    };
  },
  computed: {
    /** a dashboard widget has no support link (too small), the report's own menu page keeps it */
    shownFeedback() {
      return this.inDashboard ? Object.assign(Object.assign({}, this.feedback), {}, {
        supportUrl: ''
      }) : this.feedback;
    }
  },
  mounted() {
    // Matomo's dashboard puts a header (.widgetTop) over each widget; a menu page has none
    const el = this.$el;
    const widget = el && el.closest ? el.closest('.widget') : null;
    this.inDashboard = !!(widget && widget.querySelector('.widgetTop'));
    this.placed = true;
  },
  methods: {
    translate: external_CoreHome_["translate"]
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SavedReportFooter.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/SavedReportFooter.vue



SavedReportFootervue_type_script_lang_ts.render = SavedReportFootervue_type_template_id_7c6ffd37_render

/* harmony default export */ var SavedReportFooter = (SavedReportFootervue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/KpiCard.vue?vue&type=template&id=5df8ff4c

const KpiCardvue_type_template_id_5df8ff4c_hoisted_1 = {
  class: "fwde-page fwde-kpi-widget"
};
function KpiCardvue_type_template_id_5df8ff4c_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_ActivityIndicator = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("ActivityIndicator");
  const _component_Alert = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("Alert");
  const _component_KpiCardView = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("KpiCardView");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", KpiCardvue_type_template_id_5df8ff4c_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_ActivityIndicator, {
    loading: _ctx.loading
  }, null, 8, ["loading"]), _ctx.error ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Alert, {
    key: 0,
    severity: "warning"
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.error), 1)]),
    _: 1
  })) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.card ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_KpiCardView, {
    key: 1,
    card: _ctx.card,
    "id-site": _ctx.idSite,
    "explore-url": _ctx.exploreUrl,
    "currency-symbol": _ctx.currencySymbol,
    feedback: _ctx.feedback
  }, null, 8, ["card", "id-site", "explore-url", "currency-symbol", "feedback"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/KpiCard.vue?vue&type=template&id=5df8ff4c

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/KpiCardView.vue?vue&type=template&id=35c56814

const KpiCardViewvue_type_template_id_35c56814_hoisted_1 = ["title"];
const KpiCardViewvue_type_template_id_35c56814_hoisted_2 = {
  key: 1,
  class: "fwde-kpi__metric"
};
const KpiCardViewvue_type_template_id_35c56814_hoisted_3 = {
  class: "fwde-kpi__main"
};
const KpiCardViewvue_type_template_id_35c56814_hoisted_4 = {
  class: "fwde-kpi__value"
};
const KpiCardViewvue_type_template_id_35c56814_hoisted_5 = {
  key: 0,
  class: "fwde-kpi__partial"
};
const KpiCardViewvue_type_template_id_35c56814_hoisted_6 = {
  key: 2,
  class: "fwde-kpi__note"
};
const KpiCardViewvue_type_template_id_35c56814_hoisted_7 = {
  key: 3,
  class: "fwde-kpi__compare"
};
const KpiCardViewvue_type_template_id_35c56814_hoisted_8 = ["title"];
const KpiCardViewvue_type_template_id_35c56814_hoisted_9 = {
  key: 4,
  class: "fwde-kpi__note"
};
const KpiCardViewvue_type_template_id_35c56814_hoisted_10 = ["title"];
const KpiCardViewvue_type_template_id_35c56814_hoisted_11 = ["viewBox", "aria-label"];
const KpiCardViewvue_type_template_id_35c56814_hoisted_12 = ["d"];
const KpiCardViewvue_type_template_id_35c56814_hoisted_13 = ["d"];
const KpiCardViewvue_type_template_id_35c56814_hoisted_14 = ["title"];
const KpiCardViewvue_type_template_id_35c56814_hoisted_15 = {
  key: 0,
  class: "fwde-kpi__caption"
};
const KpiCardViewvue_type_template_id_35c56814_hoisted_16 = {
  key: 1,
  class: "fwde-kpi__covers",
  "aria-hidden": "true"
};
const KpiCardViewvue_type_template_id_35c56814_hoisted_17 = {
  key: 6,
  class: "fwde-kpi__note"
};
const KpiCardViewvue_type_template_id_35c56814_hoisted_18 = {
  key: 7,
  class: "fwde-kpi__footer"
};
const KpiCardViewvue_type_template_id_35c56814_hoisted_19 = ["href"];
function KpiCardViewvue_type_template_id_35c56814_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_FeedbackBar = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("FeedbackBar");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(['fwde-page', 'fwde-kpi', {
      'fwde-kpi--in-widget': _ctx.hasHeader
    }])
  }, [!_ctx.hasHeader ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    key: 0,
    class: "fwde-kpi__title",
    title: _ctx.titleText(_ctx.card.metricName)
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.card.title), 9, KpiCardViewvue_type_template_id_35c56814_hoisted_1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.showMetric ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", KpiCardViewvue_type_template_id_35c56814_hoisted_2, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.card.metricName), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", KpiCardViewvue_type_template_id_35c56814_hoisted_3, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", KpiCardViewvue_type_template_id_35c56814_hoisted_4, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.valueText), 1), _ctx.card.partial ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", KpiCardViewvue_type_template_id_35c56814_hoisted_5, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_KpiSoFar', _ctx.card.until || '')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), _ctx.card.valueNote ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", KpiCardViewvue_type_template_id_35c56814_hoisted_6, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.card.valueNote), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.card.comparison ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", KpiCardViewvue_type_template_id_35c56814_hoisted_7, [_ctx.change ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
    key: 0,
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(['fwde-kpi__change', `fwde-kpi__change--${_ctx.tone}`])
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.change), 3)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
    class: "fwde-kpi__baseline",
    title: _ctx.baselineTitle
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.label), 9, KpiCardViewvue_type_template_id_35c56814_hoisted_8)])) : _ctx.card.comparisonNote ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", KpiCardViewvue_type_template_id_35c56814_hoisted_9, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.card.comparisonNote), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.card.line && _ctx.card.line.length > 1 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 5
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", {
    class: "fwde-kpi__spark",
    title: _ctx.numberCovers || undefined
  }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("svg", {
    viewBox: `0 0 ${_ctx.WIDTH} ${_ctx.HEIGHT}`,
    preserveAspectRatio: "none",
    role: "img",
    "aria-label": _ctx.lineLabel
  }, [_ctx.paths.before ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("path", {
    key: 0,
    class: "fwde-kpi__line fwde-kpi__line--before",
    d: _ctx.paths.before
  }, null, 8, KpiCardViewvue_type_template_id_35c56814_hoisted_12)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.paths.number ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("path", {
    key: 1,
    class: "fwde-kpi__line fwde-kpi__line--number",
    d: _ctx.paths.number
  }, null, 8, KpiCardViewvue_type_template_id_35c56814_hoisted_13)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 8, KpiCardViewvue_type_template_id_35c56814_hoisted_11)), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.dots, dot => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
      key: dot.day,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(['fwde-kpi__dot', `fwde-kpi__dot--${dot.kind}`]),
      style: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeStyle"])({
        left: `${dot.left}%`,
        top: `${dot.top}%`
      }),
      title: dot.title
    }, null, 14, KpiCardViewvue_type_template_id_35c56814_hoisted_14);
  }), 128))], 8, KpiCardViewvue_type_template_id_35c56814_hoisted_10), _ctx.lineCaption ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", KpiCardViewvue_type_template_id_35c56814_hoisted_15, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.lineCaption), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.numberCovers ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", KpiCardViewvue_type_template_id_35c56814_hoisted_16, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.numberCovers), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64)) : _ctx.card.lineNote ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", KpiCardViewvue_type_template_id_35c56814_hoisted_17, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.card.lineNote), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), !_ctx.embedded && (_ctx.exploreUrl || _ctx.feedback.enabled) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", KpiCardViewvue_type_template_id_35c56814_hoisted_18, [_ctx.exploreUrl ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
    key: 0,
    class: "fwde-kpi__open",
    href: _ctx.exploreUrl
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkDataExploration_OpenInExploration')), 9, KpiCardViewvue_type_template_id_35c56814_hoisted_19)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_FeedbackBar, {
    "id-site": _ctx.idSite,
    topic: "kpi_card",
    question: _ctx.translate('FeinwerkDataExploration_FeedbackQuestion_kpi_card'),
    feedback: _ctx.feedback
  }, null, 8, ["id-site", "question", "feedback"])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 2);
}
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/KpiCardView.vue?vue&type=template&id=35c56814

// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/kpi.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

function arrow(sign) {
  if (sign > 0) {
    return '▲';
  }
  return sign < 0 ? '▼' : '±';
}
/** "▲ 12 %" or "▼ 140" as the card's setting says; '' without a comparison or a change. */
function changeText(card, formatters) {
  const {
    comparison
  } = card;
  if (!comparison) {
    return '';
  }
  if (card.changeAs === 'absolute') {
    if (comparison.absolute === null) {
      return '';
    }
    const amount = formatMetric(card.metric, Math.abs(comparison.absolute), formatters);
    return `${arrow(Math.sign(comparison.absolute))} ${amount}`;
  }
  if (comparison.change === null) {
    return '';
  }
  const percent = Math.round(Math.abs(comparison.change) * 100);
  return `${arrow(percent === 0 ? 0 : Math.sign(comparison.change))} ${formatters.percent(percent)}`;
}
/** Whether the change is good news: up for most metrics, down where less is better. */
function changeTone(card) {
  const absolute = card.comparison ? card.comparison.absolute : null;
  if (absolute === null || absolute === 0) {
    return 'neutral';
  }
  const up = absolute > 0;
  return up !== card.lowerIsBetter ? 'good' : 'bad';
}
/** Matomo's name of a day's weekday (Intl_Day_Long_StandAlone_1 is Monday). */
function weekdayKey(day) {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  return `Intl_Day_Long_StandAlone_${weekday === 0 ? 7 : weekday}`;
}
/**
 * "vs. average of the last N Mondays" and so on: one text per weekday (Monday 1 to Sunday 7), as
 * languages need the weekday's plural
 */
const AVERAGE_DAY_KEYS = {
  1: 'FeinwerkDataExploration_KpiVsAverageDay1',
  2: 'FeinwerkDataExploration_KpiVsAverageDay2',
  3: 'FeinwerkDataExploration_KpiVsAverageDay3',
  4: 'FeinwerkDataExploration_KpiVsAverageDay4',
  5: 'FeinwerkDataExploration_KpiVsAverageDay5',
  6: 'FeinwerkDataExploration_KpiVsAverageDay6',
  7: 'FeinwerkDataExploration_KpiVsAverageDay7'
};
/** What the change is measured against, e.g. "vs. average of the last 4 Wednesdays"; '' if none. */
function comparisonLabel(card, translate) {
  const {
    comparison
  } = card;
  if (!comparison) {
    return '';
  }
  const {
    kind,
    period,
    used
  } = comparison;
  if (period === 'range') {
    const days = (Date.parse(card.lastDay) - Date.parse(card.firstDay)) / 86400000 + 1;
    return translate('FeinwerkDataExploration_KpiVsDaysBefore', days);
  }
  if (period === 'day' && kind === 'weekday') {
    return translate('FeinwerkDataExploration_KpiVsWeekday', translate(weekdayKey(card.lastDay)));
  }
  if (kind === 'average4') {
    if (period === 'day') {
      return translate(AVERAGE_DAY_KEYS[weekdayKey(card.lastDay).slice(-1)], used);
    }
    const averages = {
      week: 'FeinwerkDataExploration_KpiVsAverageWeeks',
      month: 'FeinwerkDataExploration_KpiVsAverageMonths',
      year: 'FeinwerkDataExploration_KpiVsAverageYears'
    };
    return translate(averages[period] || averages.month, used);
  }
  const keys = {
    day: 'FeinwerkDataExploration_KpiVsPreviousDay',
    week: 'FeinwerkDataExploration_KpiVsPreviousWeek',
    month: 'FeinwerkDataExploration_KpiVsPreviousMonth',
    year: 'FeinwerkDataExploration_KpiVsPreviousYear'
  };
  return translate(keys[period] || keys.day);
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/KpiCardView.vue?vue&type=script&lang=ts








const WIDTH = 300;
const HEIGHT = 44;
const PAD = 3;
/** a day of the card (YYYY-MM-DD) in words in Matomo's language, e.g. "Wed, Nov 4" */
function dayText(day) {
  try {
    return new Intl.DateTimeFormat(external_CoreHome_["Matomo"].language || 'en', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC'
    }).format(new Date(`${day}T00:00:00Z`));
  } catch (e) {
    return day;
  }
}
/** one day, or the first and the last of several */
function daysText(firstDay, lastDay) {
  return firstDay === lastDay ? dayText(firstDay) : Object(external_CoreHome_["translate"])('FeinwerkDataExploration_RawCoverageRange', dayText(firstDay), dayText(lastDay));
}
/**
 * A KPI card: its title, the number for the dashboard's period ("so far" when it
 * includes today), the change against its comparison, the line of the last days with the days of
 * the number strong and the comparison days marked, and the footer (Open in exploration, the
 * feedback thumbs; no support link, the dashboard widget rule).
 */
/* harmony default export */ var KpiCardViewvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    FeedbackBar: FeedbackBar
  },
  props: {
    card: {
      type: Object,
      required: true
    },
    idSite: {
      type: Number,
      required: true
    },
    /** "Open in exploration"; empty in an embed, which shows no footer */
    exploreUrl: {
      type: String,
      required: true
    },
    /** the website's currency symbol */
    currencySymbol: {
      type: String,
      default: ''
    },
    feedback: {
      type: Object,
      default: () => ({
        enabled: false,
        supportUrl: '',
        version: ''
      })
    }
  },
  data() {
    // an embedded dashboard loads the card with its own module: the page's address tells
    return {
      WIDTH,
      HEIGHT,
      embedded: embeddedPage(window.location.search),
      hasHeader: false
    };
  },
  mounted() {
    // on a dashboard Matomo's widget header names the card (the widget would look crowded with
    // the name twice); an embed of the card alone has no header and keeps the name
    const widget = this.$el.closest ? this.$el.closest('.widget') : null;
    this.hasHeader = !!(widget && widget.querySelector('.widgetTop'));
  },
  computed: {
    /**
     * the metric above the number, unless the card's name (in the card or in the dashboard's
     * header) already is its name
     */
    showMetric() {
      const fold = text => text.trim().toLocaleLowerCase();
      return fold(this.card.metricName) !== '' && fold(this.card.title) !== fold(this.card.metricName);
    },
    formatters() {
      return {
        number: v => external_CoreHome_["NumberFormatter"].formatNumber(v, 2, 0),
        percent: v => external_CoreHome_["NumberFormatter"].formatPercent(v, 2, 0),
        currency: v => external_CoreHome_["NumberFormatter"].formatCurrency(v, this.currencySymbol, 2, 2),
        duration: v => formatDuration(v)
      };
    },
    valueText() {
      return this.card.value === null ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_KpiNoValue') : formatMetric(this.card.metric, this.card.value, this.formatters);
    },
    change() {
      return changeText(this.card, this.formatters);
    },
    tone() {
      return changeTone(this.card);
    },
    label() {
      return comparisonLabel(this.card, external_CoreHome_["translate"]);
    },
    /** the baseline's value and its days, for the tooltip */
    baselineTitle() {
      const {
        comparison
      } = this.card;
      if (!comparison) {
        return '';
      }
      const days = comparison.spans.filter(span => span.value !== null).map(span => daysText(span.firstDay, span.lastDay));
      // a date has a comma of its own ("Mon, Nov 9")
      return `${formatMetric(this.card.metric, comparison.baseline, this.formatters)} (${days.join('; ')})`;
    },
    values() {
      return (this.card.line || []).map(point => point.value);
    },
    scale() {
      const numbers = this.values.filter(v => v !== null);
      const min = numbers.length ? Math.min(...numbers) : 0;
      const max = numbers.length ? Math.max(...numbers) : 1;
      return {
        min,
        max: max === min ? min + 1 : max
      };
    },
    /** where the days of the number begin on the line: 0 when all of it belongs to them */
    numberFrom() {
      const line = this.card.line || [];
      const at = line.findIndex(point => point.day >= this.card.firstDay);
      return at < 0 ? line.length : at;
    },
    /**
     * the line in two parts, before and in the days of the number; the way to its first day belongs
     * to the days before. A number of one day has no part of its own: the dot at the end is it.
     */
    paths() {
      const {
        values,
        numberFrom
      } = this;
      const part = (from, to) => to > from ? linePath(values.map((value, i) => i >= from && i <= to ? value : null), this.x, this.y) : '';
      return {
        before: part(0, numberFrom),
        number: part(numberFrom, values.length - 1)
      };
    },
    /**
     * in words which days of the line the number covers, '' when it covers all of them: up to the
     * line's end, as a period that is not over yet goes on after it
     */
    numberCovers() {
      const {
        firstDay,
        lastDay,
        line
      } = this.card;
      const end = line && line.length ? line[line.length - 1].day : lastDay;
      return this.numberFrom > 0 ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_KpiLineNumber', daysText(firstDay, end < firstDay ? lastDay : end)) : '';
    },
    /**
     * the compared days (hollow) and the last value of the number's days (filled), in percent of
     * the line's box
     */
    dots() {
      const line = this.card.line || [];
      let last = line.length - 1;
      while (last > this.numberFrom && line[last].value === null) {
        last -= 1;
      }
      return line.map((point, i) => ({
        point,
        i
      })).filter(({
        point,
        i
      }) => point.value !== null && (point.baseline || i === last)).map(({
        point,
        i
      }) => ({
        day: point.day,
        kind: i === last ? 'end' : 'day',
        left: Math.round(this.x(i) / WIDTH * 10000) / 100,
        top: Math.round(this.y(point.value) / HEIGHT * 10000) / 100,
        title: `${dayText(point.day)}: ${formatMetric(this.card.metric, point.value, this.formatters)}`
      }));
    },
    /** a line shorter than the card's period says which days it covers */
    lineCaption() {
      const line = this.card.line || [];
      return line.length && line[0].day > this.card.firstDay ? Object(external_CoreHome_["translate"])('FeinwerkDataExploration_KpiLineLastDays', String(line.length)) : '';
    },
    lineLabel() {
      const line = this.card.line || [];
      return line.length ? [`${this.card.metricName}: ${daysText(line[0].day, line[line.length - 1].day)}`, this.numberCovers].filter(Boolean).join('; ') : '';
    }
  },
  methods: {
    titleText: titleText,
    translate: external_CoreHome_["translate"],
    x(index) {
      const count = Math.max(1, (this.card.line || []).length - 1);
      return PAD + index * (WIDTH - 2 * PAD) / count;
    },
    y(value) {
      const {
        min,
        max
      } = this.scale;
      return HEIGHT - 6 - (value - min) / (max - min) * (HEIGHT - 6 - PAD);
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/KpiCardView.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/KpiCardView.vue



KpiCardViewvue_type_script_lang_ts.render = KpiCardViewvue_type_template_id_35c56814_render

/* harmony default export */ var KpiCardView = (KpiCardViewvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkDataExploration/vue/src/KpiCard.vue?vue&type=script&lang=ts




/**
 * A KPI card's dashboard widget: asks FeinwerkDataExploration.getKpiCard for the
 * dashboard's period and segment and shows the card, or why it cannot.
 */
/* harmony default export */ var KpiCardvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    ActivityIndicator: external_CoreHome_["ActivityIndicator"],
    Alert: external_CoreHome_["Alert"],
    KpiCardView: KpiCardView
  },
  props: {
    idSite: {
      type: Number,
      required: true
    },
    idSaved: {
      type: Number,
      required: true
    },
    exploreUrl: {
      type: String,
      required: true
    },
    currencySymbol: {
      type: String,
      default: ''
    },
    feedback: {
      type: Object,
      default: () => ({
        enabled: false,
        supportUrl: '',
        version: ''
      })
    }
  },
  data() {
    return {
      card: null,
      loading: true,
      error: ''
    };
  },
  mounted() {
    loadKpiCard(this.idSaved).then(card => {
      this.card = card;
    }).catch(e => {
      this.error = errorText(e);
    }).finally(() => {
      this.loading = false;
    });
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/KpiCard.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/KpiCard.vue



KpiCardvue_type_script_lang_ts.render = KpiCardvue_type_template_id_5df8ff4c_render

/* harmony default export */ var KpiCard = (KpiCardvue_type_script_lang_ts);
// CONCATENATED MODULE: ./plugins/FeinwerkDataExploration/vue/src/index.ts
/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */




// CONCATENATED MODULE: ./node_modules/@vue/cli-service/lib/commands/build/entry-lib-no-default.js




/***/ })

/******/ });
});
//# sourceMappingURL=FeinwerkDataExploration.umd.js.map