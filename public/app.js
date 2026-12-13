(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/react/cjs/react.production.js
  var require_react_production = __commonJS({
    "node_modules/react/cjs/react.production.js"(exports) {
      "use strict";
      var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
      var REACT_PORTAL_TYPE = Symbol.for("react.portal");
      var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
      var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
      var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
      var REACT_CONSUMER_TYPE = Symbol.for("react.consumer");
      var REACT_CONTEXT_TYPE = Symbol.for("react.context");
      var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
      var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
      var REACT_MEMO_TYPE = Symbol.for("react.memo");
      var REACT_LAZY_TYPE = Symbol.for("react.lazy");
      var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
      var REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition");
      var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
      function getIteratorFn(maybeIterable) {
        if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
        maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
        return "function" === typeof maybeIterable ? maybeIterable : null;
      }
      var ReactNoopUpdateQueue = {
        isMounted: function() {
          return false;
        },
        enqueueForceUpdate: function() {
        },
        enqueueReplaceState: function() {
        },
        enqueueSetState: function() {
        }
      };
      var assign = Object.assign;
      var emptyObject = {};
      function Component(props, context, updater) {
        this.props = props;
        this.context = context;
        this.refs = emptyObject;
        this.updater = updater || ReactNoopUpdateQueue;
      }
      Component.prototype.isReactComponent = {};
      Component.prototype.setState = function(partialState, callback) {
        if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState)
          throw Error(
            "takes an object of state variables to update or a function which returns an object of state variables."
          );
        this.updater.enqueueSetState(this, partialState, callback, "setState");
      };
      Component.prototype.forceUpdate = function(callback) {
        this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
      };
      function ComponentDummy() {
      }
      ComponentDummy.prototype = Component.prototype;
      function PureComponent(props, context, updater) {
        this.props = props;
        this.context = context;
        this.refs = emptyObject;
        this.updater = updater || ReactNoopUpdateQueue;
      }
      var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
      pureComponentPrototype.constructor = PureComponent;
      assign(pureComponentPrototype, Component.prototype);
      pureComponentPrototype.isPureReactComponent = true;
      var isArrayImpl = Array.isArray;
      function noop() {
      }
      var ReactSharedInternals = { H: null, A: null, T: null, S: null };
      var hasOwnProperty = Object.prototype.hasOwnProperty;
      function ReactElement(type, key, props) {
        var refProp = props.ref;
        return {
          $$typeof: REACT_ELEMENT_TYPE,
          type,
          key,
          ref: void 0 !== refProp ? refProp : null,
          props
        };
      }
      function cloneAndReplaceKey(oldElement, newKey) {
        return ReactElement(oldElement.type, newKey, oldElement.props);
      }
      function isValidElement(object) {
        return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
      }
      function escape(key) {
        var escaperLookup = { "=": "=0", ":": "=2" };
        return "$" + key.replace(/[=:]/g, function(match) {
          return escaperLookup[match];
        });
      }
      var userProvidedKeyEscapeRegex = /\/+/g;
      function getElementKey(element, index) {
        return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
      }
      function resolveThenable(thenable) {
        switch (thenable.status) {
          case "fulfilled":
            return thenable.value;
          case "rejected":
            throw thenable.reason;
          default:
            switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(
              function(fulfilledValue) {
                "pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
              },
              function(error) {
                "pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
              }
            )), thenable.status) {
              case "fulfilled":
                return thenable.value;
              case "rejected":
                throw thenable.reason;
            }
        }
        throw thenable;
      }
      function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
        var type = typeof children;
        if ("undefined" === type || "boolean" === type) children = null;
        var invokeCallback = false;
        if (null === children) invokeCallback = true;
        else
          switch (type) {
            case "bigint":
            case "string":
            case "number":
              invokeCallback = true;
              break;
            case "object":
              switch (children.$$typeof) {
                case REACT_ELEMENT_TYPE:
                case REACT_PORTAL_TYPE:
                  invokeCallback = true;
                  break;
                case REACT_LAZY_TYPE:
                  return invokeCallback = children._init, mapIntoArray(
                    invokeCallback(children._payload),
                    array,
                    escapedPrefix,
                    nameSoFar,
                    callback
                  );
              }
          }
        if (invokeCallback)
          return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
            return c;
          })) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(
            callback,
            escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(
              userProvidedKeyEscapeRegex,
              "$&/"
            ) + "/") + invokeCallback
          )), array.push(callback)), 1;
        invokeCallback = 0;
        var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
        if (isArrayImpl(children))
          for (var i = 0; i < children.length; i++)
            nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(
              nameSoFar,
              array,
              escapedPrefix,
              type,
              callback
            );
        else if (i = getIteratorFn(children), "function" === typeof i)
          for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done; )
            nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(
              nameSoFar,
              array,
              escapedPrefix,
              type,
              callback
            );
        else if ("object" === type) {
          if ("function" === typeof children.then)
            return mapIntoArray(
              resolveThenable(children),
              array,
              escapedPrefix,
              nameSoFar,
              callback
            );
          array = String(children);
          throw Error(
            "Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead."
          );
        }
        return invokeCallback;
      }
      function mapChildren(children, func, context) {
        if (null == children) return children;
        var result = [], count = 0;
        mapIntoArray(children, result, "", "", function(child) {
          return func.call(context, child, count++);
        });
        return result;
      }
      function lazyInitializer(payload) {
        if (-1 === payload._status) {
          var ctor = payload._result, thenable = ctor();
          thenable.then(
            function(moduleObject) {
              if (0 === payload._status || -1 === payload._status)
                payload._status = 1, payload._result = moduleObject, void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
            },
            function(error) {
              if (0 === payload._status || -1 === payload._status)
                payload._status = 2, payload._result = error, void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
            }
          );
          -1 === payload._status && (payload._status = 0, payload._result = thenable);
        }
        if (1 === payload._status) return payload._result.default;
        throw payload._result;
      }
      var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
        if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
          var event = new window.ErrorEvent("error", {
            bubbles: true,
            cancelable: true,
            message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
            error
          });
          if (!window.dispatchEvent(event)) return;
        } else if ("object" === typeof process && "function" === typeof process.emit) {
          process.emit("uncaughtException", error);
          return;
        }
        console.error(error);
      };
      function startTransition(scope) {
        var prevTransition = ReactSharedInternals.T, currentTransition = {};
        currentTransition.types = null !== prevTransition ? prevTransition.types : null;
        ReactSharedInternals.T = currentTransition;
        try {
          var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
          null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
          "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
        } catch (error) {
          reportGlobalError(error);
        } finally {
          null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
        }
      }
      function addTransitionType(type) {
        var transition = ReactSharedInternals.T;
        if (null !== transition) {
          var transitionTypes = transition.types;
          null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
        } else startTransition(addTransitionType.bind(null, type));
      }
      var Children = {
        map: mapChildren,
        forEach: function(children, forEachFunc, forEachContext) {
          mapChildren(
            children,
            function() {
              forEachFunc.apply(this, arguments);
            },
            forEachContext
          );
        },
        count: function(children) {
          var n = 0;
          mapChildren(children, function() {
            n++;
          });
          return n;
        },
        toArray: function(children) {
          return mapChildren(children, function(child) {
            return child;
          }) || [];
        },
        only: function(children) {
          if (!isValidElement(children))
            throw Error(
              "React.Children.only expected to receive a single React element child."
            );
          return children;
        }
      };
      exports.Activity = REACT_ACTIVITY_TYPE;
      exports.Children = Children;
      exports.Component = Component;
      exports.Fragment = REACT_FRAGMENT_TYPE;
      exports.Profiler = REACT_PROFILER_TYPE;
      exports.PureComponent = PureComponent;
      exports.StrictMode = REACT_STRICT_MODE_TYPE;
      exports.Suspense = REACT_SUSPENSE_TYPE;
      exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
      exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
      exports.__COMPILER_RUNTIME = {
        __proto__: null,
        c: function(size) {
          return ReactSharedInternals.H.useMemoCache(size);
        }
      };
      exports.addTransitionType = addTransitionType;
      exports.cache = function(fn) {
        return function() {
          return fn.apply(null, arguments);
        };
      };
      exports.cacheSignal = function() {
        return null;
      };
      exports.cloneElement = function(element, config, children) {
        if (null === element || void 0 === element)
          throw Error(
            "The argument must be a React element, but you passed " + element + "."
          );
        var props = assign({}, element.props), key = element.key;
        if (null != config)
          for (propName in void 0 !== config.key && (key = "" + config.key), config)
            !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
        var propName = arguments.length - 2;
        if (1 === propName) props.children = children;
        else if (1 < propName) {
          for (var childArray = Array(propName), i = 0; i < propName; i++)
            childArray[i] = arguments[i + 2];
          props.children = childArray;
        }
        return ReactElement(element.type, key, props);
      };
      exports.createContext = function(defaultValue) {
        defaultValue = {
          $$typeof: REACT_CONTEXT_TYPE,
          _currentValue: defaultValue,
          _currentValue2: defaultValue,
          _threadCount: 0,
          Provider: null,
          Consumer: null
        };
        defaultValue.Provider = defaultValue;
        defaultValue.Consumer = {
          $$typeof: REACT_CONSUMER_TYPE,
          _context: defaultValue
        };
        return defaultValue;
      };
      exports.createElement = function(type, config, children) {
        var propName, props = {}, key = null;
        if (null != config)
          for (propName in void 0 !== config.key && (key = "" + config.key), config)
            hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
        var childrenLength = arguments.length - 2;
        if (1 === childrenLength) props.children = children;
        else if (1 < childrenLength) {
          for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++)
            childArray[i] = arguments[i + 2];
          props.children = childArray;
        }
        if (type && type.defaultProps)
          for (propName in childrenLength = type.defaultProps, childrenLength)
            void 0 === props[propName] && (props[propName] = childrenLength[propName]);
        return ReactElement(type, key, props);
      };
      exports.createRef = function() {
        return { current: null };
      };
      exports.forwardRef = function(render) {
        return { $$typeof: REACT_FORWARD_REF_TYPE, render };
      };
      exports.isValidElement = isValidElement;
      exports.lazy = function(ctor) {
        return {
          $$typeof: REACT_LAZY_TYPE,
          _payload: { _status: -1, _result: ctor },
          _init: lazyInitializer
        };
      };
      exports.memo = function(type, compare) {
        return {
          $$typeof: REACT_MEMO_TYPE,
          type,
          compare: void 0 === compare ? null : compare
        };
      };
      exports.startTransition = startTransition;
      exports.unstable_useCacheRefresh = function() {
        return ReactSharedInternals.H.useCacheRefresh();
      };
      exports.use = function(usable) {
        return ReactSharedInternals.H.use(usable);
      };
      exports.useActionState = function(action, initialState, permalink) {
        return ReactSharedInternals.H.useActionState(action, initialState, permalink);
      };
      exports.useCallback = function(callback, deps) {
        return ReactSharedInternals.H.useCallback(callback, deps);
      };
      exports.useContext = function(Context) {
        return ReactSharedInternals.H.useContext(Context);
      };
      exports.useDebugValue = function() {
      };
      exports.useDeferredValue = function(value, initialValue) {
        return ReactSharedInternals.H.useDeferredValue(value, initialValue);
      };
      exports.useEffect = function(create, deps) {
        return ReactSharedInternals.H.useEffect(create, deps);
      };
      exports.useEffectEvent = function(callback) {
        return ReactSharedInternals.H.useEffectEvent(callback);
      };
      exports.useId = function() {
        return ReactSharedInternals.H.useId();
      };
      exports.useImperativeHandle = function(ref, create, deps) {
        return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
      };
      exports.useInsertionEffect = function(create, deps) {
        return ReactSharedInternals.H.useInsertionEffect(create, deps);
      };
      exports.useLayoutEffect = function(create, deps) {
        return ReactSharedInternals.H.useLayoutEffect(create, deps);
      };
      exports.useMemo = function(create, deps) {
        return ReactSharedInternals.H.useMemo(create, deps);
      };
      exports.useOptimistic = function(passthrough, reducer) {
        return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
      };
      exports.useReducer = function(reducer, initialArg, init) {
        return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
      };
      exports.useRef = function(initialValue) {
        return ReactSharedInternals.H.useRef(initialValue);
      };
      exports.useState = function(initialState) {
        return ReactSharedInternals.H.useState(initialState);
      };
      exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
        return ReactSharedInternals.H.useSyncExternalStore(
          subscribe,
          getSnapshot,
          getServerSnapshot
        );
      };
      exports.useTransition = function() {
        return ReactSharedInternals.H.useTransition();
      };
      exports.version = "19.3.1";
    }
  });

  // node_modules/react/index.js
  var require_react = __commonJS({
    "node_modules/react/index.js"(exports, module) {
      "use strict";
      if (true) {
        module.exports = require_react_production();
      } else {
        module.exports = null;
      }
    }
  });

  // node_modules/scheduler/cjs/scheduler.production.js
  var require_scheduler_production = __commonJS({
    "node_modules/scheduler/cjs/scheduler.production.js"(exports) {
      "use strict";
      function push(heap, node) {
        var index = heap.length;
        heap.push(node);
        a: for (; 0 < index; ) {
          var parentIndex = index - 1 >>> 1, parent = heap[parentIndex];
          if (0 < compare(parent, node))
            heap[parentIndex] = node, heap[index] = parent, index = parentIndex;
          else break a;
        }
      }
      function peek(heap) {
        return 0 === heap.length ? null : heap[0];
      }
      function pop(heap) {
        if (0 === heap.length) return null;
        var first = heap[0], last = heap.pop();
        if (last !== first) {
          heap[0] = last;
          a: for (var index = 0, length = heap.length, halfLength = length >>> 1; index < halfLength; ) {
            var leftIndex = 2 * (index + 1) - 1, left = heap[leftIndex], rightIndex = leftIndex + 1, right = heap[rightIndex];
            if (0 > compare(left, last))
              rightIndex < length && 0 > compare(right, left) ? (heap[index] = right, heap[rightIndex] = last, index = rightIndex) : (heap[index] = left, heap[leftIndex] = last, index = leftIndex);
            else if (rightIndex < length && 0 > compare(right, last))
              heap[index] = right, heap[rightIndex] = last, index = rightIndex;
            else break a;
          }
        }
        return first;
      }
      function compare(a, b) {
        var diff = a.sortIndex - b.sortIndex;
        return 0 !== diff ? diff : a.id - b.id;
      }
      exports.unstable_now = void 0;
      if ("object" === typeof performance && "function" === typeof performance.now) {
        localPerformance = performance;
        exports.unstable_now = function() {
          return localPerformance.now();
        };
      } else {
        localDate = Date, initialTime = localDate.now();
        exports.unstable_now = function() {
          return localDate.now() - initialTime;
        };
      }
      var localPerformance;
      var localDate;
      var initialTime;
      var taskQueue = [];
      var timerQueue = [];
      var taskIdCounter = 1;
      var currentTask = null;
      var currentPriorityLevel = 3;
      var isPerformingWork = false;
      var isHostCallbackScheduled = false;
      var isHostTimeoutScheduled = false;
      var needsPaint = false;
      var localSetTimeout = "function" === typeof setTimeout ? setTimeout : null;
      var localClearTimeout = "function" === typeof clearTimeout ? clearTimeout : null;
      var localSetImmediate = "undefined" !== typeof setImmediate ? setImmediate : null;
      function advanceTimers(currentTime) {
        for (var timer = peek(timerQueue); null !== timer; ) {
          if (null === timer.callback) pop(timerQueue);
          else if (timer.startTime <= currentTime)
            pop(timerQueue), timer.sortIndex = timer.expirationTime, push(taskQueue, timer);
          else break;
          timer = peek(timerQueue);
        }
      }
      function handleTimeout(currentTime) {
        isHostTimeoutScheduled = false;
        advanceTimers(currentTime);
        if (!isHostCallbackScheduled)
          if (null !== peek(taskQueue))
            isHostCallbackScheduled = true, isMessageLoopRunning || (isMessageLoopRunning = true, schedulePerformWorkUntilDeadline());
          else {
            var firstTimer = peek(timerQueue);
            null !== firstTimer && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
          }
      }
      var isMessageLoopRunning = false;
      var taskTimeoutID = -1;
      var frameInterval = 5;
      var startTime = -1;
      function shouldYieldToHost() {
        return needsPaint ? true : exports.unstable_now() - startTime < frameInterval ? false : true;
      }
      function performWorkUntilDeadline() {
        needsPaint = false;
        if (isMessageLoopRunning) {
          var currentTime = exports.unstable_now();
          startTime = currentTime;
          var hasMoreWork = true;
          try {
            a: {
              isHostCallbackScheduled = false;
              isHostTimeoutScheduled && (isHostTimeoutScheduled = false, localClearTimeout(taskTimeoutID), taskTimeoutID = -1);
              isPerformingWork = true;
              var previousPriorityLevel = currentPriorityLevel;
              try {
                b: {
                  advanceTimers(currentTime);
                  for (currentTask = peek(taskQueue); null !== currentTask && !(currentTask.expirationTime > currentTime && shouldYieldToHost()); ) {
                    var callback = currentTask.callback;
                    if ("function" === typeof callback) {
                      currentTask.callback = null;
                      currentPriorityLevel = currentTask.priorityLevel;
                      var continuationCallback = callback(
                        currentTask.expirationTime <= currentTime
                      );
                      currentTime = exports.unstable_now();
                      if ("function" === typeof continuationCallback) {
                        currentTask.callback = continuationCallback;
                        advanceTimers(currentTime);
                        hasMoreWork = true;
                        break b;
                      }
                      currentTask === peek(taskQueue) && pop(taskQueue);
                      advanceTimers(currentTime);
                    } else pop(taskQueue);
                    currentTask = peek(taskQueue);
                  }
                  if (null !== currentTask) hasMoreWork = true;
                  else {
                    var firstTimer = peek(timerQueue);
                    null !== firstTimer && requestHostTimeout(
                      handleTimeout,
                      firstTimer.startTime - currentTime
                    );
                    hasMoreWork = false;
                  }
                }
                break a;
              } finally {
                currentTask = null, currentPriorityLevel = previousPriorityLevel, isPerformingWork = false;
              }
              hasMoreWork = void 0;
            }
          } finally {
            hasMoreWork ? schedulePerformWorkUntilDeadline() : isMessageLoopRunning = false;
          }
        }
      }
      var schedulePerformWorkUntilDeadline;
      if ("function" === typeof localSetImmediate)
        schedulePerformWorkUntilDeadline = function() {
          localSetImmediate(performWorkUntilDeadline);
        };
      else if ("undefined" !== typeof MessageChannel) {
        channel = new MessageChannel(), port = channel.port2;
        channel.port1.onmessage = performWorkUntilDeadline;
        schedulePerformWorkUntilDeadline = function() {
          port.postMessage(null);
        };
      } else
        schedulePerformWorkUntilDeadline = function() {
          localSetTimeout(performWorkUntilDeadline, 0);
        };
      var channel;
      var port;
      function requestHostTimeout(callback, ms) {
        taskTimeoutID = localSetTimeout(function() {
          callback(exports.unstable_now());
        }, ms);
      }
      exports.unstable_IdlePriority = 5;
      exports.unstable_ImmediatePriority = 1;
      exports.unstable_LowPriority = 4;
      exports.unstable_NormalPriority = 3;
      exports.unstable_Profiling = null;
      exports.unstable_UserBlockingPriority = 2;
      exports.unstable_cancelCallback = function(task) {
        task.callback = null;
      };
      exports.unstable_forceFrameRate = function(fps) {
        0 > fps || 125 < fps ? console.error(
          "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
        ) : frameInterval = 0 < fps ? Math.floor(1e3 / fps) : 5;
      };
      exports.unstable_getCurrentPriorityLevel = function() {
        return currentPriorityLevel;
      };
      exports.unstable_next = function(eventHandler) {
        switch (currentPriorityLevel) {
          case 1:
          case 2:
          case 3:
            var priorityLevel = 3;
            break;
          default:
            priorityLevel = currentPriorityLevel;
        }
        var previousPriorityLevel = currentPriorityLevel;
        currentPriorityLevel = priorityLevel;
        try {
          return eventHandler();
        } finally {
          currentPriorityLevel = previousPriorityLevel;
        }
      };
      exports.unstable_requestPaint = function() {
        needsPaint = true;
      };
      exports.unstable_runWithPriority = function(priorityLevel, eventHandler) {
        switch (priorityLevel) {
          case 1:
          case 2:
          case 3:
          case 4:
          case 5:
            break;
          default:
            priorityLevel = 3;
        }
        var previousPriorityLevel = currentPriorityLevel;
        currentPriorityLevel = priorityLevel;
        try {
          return eventHandler();
        } finally {
          currentPriorityLevel = previousPriorityLevel;
        }
      };
      exports.unstable_scheduleCallback = function(priorityLevel, callback, options) {
        var currentTime = exports.unstable_now();
        "object" === typeof options && null !== options ? (options = options.delay, options = "number" === typeof options && 0 < options ? currentTime + options : currentTime) : options = currentTime;
        switch (priorityLevel) {
          case 1:
            var timeout = -1;
            break;
          case 2:
            timeout = 250;
            break;
          case 5:
            timeout = 1073741823;
            break;
          case 4:
            timeout = 1e4;
            break;
          default:
            timeout = 5e3;
        }
        timeout = options + timeout;
        priorityLevel = {
          id: taskIdCounter++,
          callback,
          priorityLevel,
          startTime: options,
          expirationTime: timeout,
          sortIndex: -1
        };
        options > currentTime ? (priorityLevel.sortIndex = options, push(timerQueue, priorityLevel), null === peek(taskQueue) && priorityLevel === peek(timerQueue) && (isHostTimeoutScheduled ? (localClearTimeout(taskTimeoutID), taskTimeoutID = -1) : isHostTimeoutScheduled = true, requestHostTimeout(handleTimeout, options - currentTime))) : (priorityLevel.sortIndex = timeout, push(taskQueue, priorityLevel), isHostCallbackScheduled || isPerformingWork || (isHostCallbackScheduled = true, isMessageLoopRunning || (isMessageLoopRunning = true, schedulePerformWorkUntilDeadline())));
        return priorityLevel;
      };
      exports.unstable_shouldYield = shouldYieldToHost;
      exports.unstable_wrapCallback = function(callback) {
        var parentPriorityLevel = currentPriorityLevel;
        return function() {
          var previousPriorityLevel = currentPriorityLevel;
          currentPriorityLevel = parentPriorityLevel;
          try {
            return callback.apply(this, arguments);
          } finally {
            currentPriorityLevel = previousPriorityLevel;
          }
        };
      };
    }
  });

  // node_modules/scheduler/index.js
  var require_scheduler = __commonJS({
    "node_modules/scheduler/index.js"(exports, module) {
      "use strict";
      if (true) {
        module.exports = require_scheduler_production();
      } else {
        module.exports = null;
      }
    }
  });

  // node_modules/react-dom/cjs/react-dom.production.js
  var require_react_dom_production = __commonJS({
    "node_modules/react-dom/cjs/react-dom.production.js"(exports) {
      "use strict";
      var React11 = require_react();
      function formatProdErrorMessage(code) {
        var url = "https://react.dev/errors/" + code;
        if (1 < arguments.length) {
          url += "?args[]=" + encodeURIComponent(arguments[1]);
          for (var i = 2; i < arguments.length; i++)
            url += "&args[]=" + encodeURIComponent(arguments[i]);
        }
        return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
      }
      function noop() {
      }
      var Internals = {
        d: {
          f: noop,
          r: function() {
            throw Error(formatProdErrorMessage(522));
          },
          D: noop,
          C: noop,
          L: noop,
          m: noop,
          X: noop,
          S: noop,
          M: noop
        },
        p: 0,
        findDOMNode: null
      };
      var REACT_PORTAL_TYPE = Symbol.for("react.portal");
      var REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable");
      var REACT_OPTIMISTIC_KEY = Symbol.for("react.optimistic_key");
      function createPortal$1(children, containerInfo, implementation) {
        var key = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : null;
        return {
          $$typeof: REACT_PORTAL_TYPE,
          key: null == key ? null : key === REACT_OPTIMISTIC_KEY ? REACT_OPTIMISTIC_KEY : "" + key,
          children,
          containerInfo,
          implementation
        };
      }
      var ReactSharedInternals = React11.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
      function getCrossOriginStringAs(as, input) {
        if ("font" === as) return "";
        if ("string" === typeof input)
          return "use-credentials" === input ? input : "";
      }
      exports.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Internals;
      exports.browser = function(reason) {
        return { $$typeof: REACT_RECOVERABLE_TYPE, _reason: reason };
      };
      exports.createPortal = function(children, container) {
        var key = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : null;
        if (!container || 1 !== container.nodeType && 9 !== container.nodeType && 11 !== container.nodeType)
          throw Error(formatProdErrorMessage(299));
        return createPortal$1(children, container, null, key);
      };
      exports.flushSync = function(fn) {
        var previousTransition = ReactSharedInternals.T, previousUpdatePriority = Internals.p;
        try {
          if (ReactSharedInternals.T = null, Internals.p = 2, fn) return fn();
        } finally {
          ReactSharedInternals.T = previousTransition, Internals.p = previousUpdatePriority, Internals.d.f();
        }
      };
      exports.preconnect = function(href, options) {
        "string" === typeof href && (options ? (options = options.crossOrigin, options = "string" === typeof options ? "use-credentials" === options ? options : "" : void 0) : options = null, Internals.d.C(href, options));
      };
      exports.prefetchDNS = function(href) {
        "string" === typeof href && Internals.d.D(href);
      };
      exports.preinit = function(href, options) {
        if ("string" === typeof href && options && "string" === typeof options.as) {
          var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin), integrity = "string" === typeof options.integrity ? options.integrity : void 0, fetchPriority = "string" === typeof options.fetchPriority ? options.fetchPriority : void 0;
          "style" === as ? Internals.d.S(
            href,
            "string" === typeof options.precedence ? options.precedence : void 0,
            {
              crossOrigin,
              integrity,
              fetchPriority
            }
          ) : "script" === as && Internals.d.X(href, {
            crossOrigin,
            integrity,
            fetchPriority,
            nonce: "string" === typeof options.nonce ? options.nonce : void 0
          });
        }
      };
      exports.preinitModule = function(href, options) {
        if ("string" === typeof href)
          if ("object" === typeof options && null !== options) {
            if (null == options.as || "script" === options.as) {
              var crossOrigin = getCrossOriginStringAs(
                options.as,
                options.crossOrigin
              );
              Internals.d.M(href, {
                crossOrigin,
                integrity: "string" === typeof options.integrity ? options.integrity : void 0,
                nonce: "string" === typeof options.nonce ? options.nonce : void 0,
                fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
              });
            }
          } else null == options && Internals.d.M(href);
      };
      exports.preload = function(href, options) {
        if ("string" === typeof href && "object" === typeof options && null !== options && "string" === typeof options.as) {
          var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin);
          Internals.d.L(href, as, {
            crossOrigin,
            integrity: "string" === typeof options.integrity ? options.integrity : void 0,
            nonce: "string" === typeof options.nonce ? options.nonce : void 0,
            type: "string" === typeof options.type ? options.type : void 0,
            fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0,
            referrerPolicy: "string" === typeof options.referrerPolicy ? options.referrerPolicy : void 0,
            imageSrcSet: "string" === typeof options.imageSrcSet ? options.imageSrcSet : void 0,
            imageSizes: "string" === typeof options.imageSizes ? options.imageSizes : void 0,
            media: "string" === typeof options.media ? options.media : void 0
          });
        }
      };
      exports.preloadModule = function(href, options) {
        if ("string" === typeof href)
          if (options) {
            var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
            Internals.d.m(href, {
              as: "string" === typeof options.as && "script" !== options.as ? options.as : void 0,
              crossOrigin,
              integrity: "string" === typeof options.integrity ? options.integrity : void 0,
              nonce: "string" === typeof options.nonce ? options.nonce : void 0,
              fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
            });
          } else Internals.d.m(href);
      };
      exports.requestFormReset = function(form) {
        Internals.d.r(form);
      };
      exports.unstable_batchedUpdates = function(fn, a) {
        return fn(a);
      };
      exports.useFormState = function(action, initialState, permalink) {
        return ReactSharedInternals.H.useFormState(action, initialState, permalink);
      };
      exports.useFormStatus = function() {
        return ReactSharedInternals.H.useHostTransitionStatus();
      };
      exports.version = "19.3.1";
    }
  });

  // node_modules/react-dom/index.js
  var require_react_dom = __commonJS({
    "node_modules/react-dom/index.js"(exports, module) {
      "use strict";
      function checkDCE() {
        if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") {
          return;
        }
        if (false) {
          throw new Error("^_^");
        }
        try {
          __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
        } catch (err) {
          console.error(err);
        }
      }
      if (true) {
        checkDCE();
        module.exports = require_react_dom_production();
      } else {
        module.exports = null;
      }
    }
  });

  // node_modules/react-dom/cjs/react-dom-client.production.js
  var require_react_dom_client_production = __commonJS({
    "node_modules/react-dom/cjs/react-dom-client.production.js"(exports) {
      "use strict";
      var Scheduler = require_scheduler();
      var React11 = require_react();
      var ReactDOM = require_react_dom();
      function formatProdErrorMessage(code) {
        var url = "https://react.dev/errors/" + code;
        if (1 < arguments.length) {
          url += "?args[]=" + encodeURIComponent(arguments[1]);
          for (var i = 2; i < arguments.length; i++)
            url += "&args[]=" + encodeURIComponent(arguments[i]);
        }
        return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
      }
      function isValidContainer(node) {
        return !(!node || 1 !== node.nodeType && 9 !== node.nodeType && 11 !== node.nodeType);
      }
      function getNearestMountedFiber(fiber) {
        for (var node = fiber, nextNode = node; nextNode && !nextNode.alternate; )
          node = nextNode, 0 !== (node.flags & 4098) && (fiber = node.return), nextNode = node.return;
        for (; node.return; ) node = node.return;
        return 3 === node.tag ? fiber : null;
      }
      function getSuspenseInstanceFromFiber(fiber) {
        if (13 === fiber.tag) {
          var suspenseState = fiber.memoizedState;
          null === suspenseState && (fiber = fiber.alternate, null !== fiber && (suspenseState = fiber.memoizedState));
          if (null !== suspenseState) return suspenseState.dehydrated;
        }
        return null;
      }
      function getActivityInstanceFromFiber(fiber) {
        if (31 === fiber.tag) {
          var activityState = fiber.memoizedState;
          null === activityState && (fiber = fiber.alternate, null !== fiber && (activityState = fiber.memoizedState));
          if (null !== activityState) return activityState.dehydrated;
        }
        return null;
      }
      function assertIsMounted(fiber) {
        if (getNearestMountedFiber(fiber) !== fiber)
          throw Error(formatProdErrorMessage(188));
      }
      function findCurrentFiberUsingSlowPath(fiber) {
        var alternate = fiber.alternate;
        if (!alternate) {
          alternate = getNearestMountedFiber(fiber);
          if (null === alternate) throw Error(formatProdErrorMessage(188));
          return alternate !== fiber ? null : fiber;
        }
        for (var a = fiber, b = alternate; ; ) {
          var parentA = a.return;
          if (null === parentA) break;
          var parentB = parentA.alternate;
          if (null === parentB) {
            b = parentA.return;
            if (null !== b) {
              a = b;
              continue;
            }
            break;
          }
          if (parentA.child === parentB.child) {
            for (parentB = parentA.child; parentB; ) {
              if (parentB === a) return assertIsMounted(parentA), fiber;
              if (parentB === b) return assertIsMounted(parentA), alternate;
              parentB = parentB.sibling;
            }
            throw Error(formatProdErrorMessage(188));
          }
          if (a.return !== b.return) a = parentA, b = parentB;
          else {
            for (var didFindChild = false, child$0 = parentA.child; child$0; ) {
              if (child$0 === a) {
                didFindChild = true;
                a = parentA;
                b = parentB;
                break;
              }
              if (child$0 === b) {
                didFindChild = true;
                b = parentA;
                a = parentB;
                break;
              }
              child$0 = child$0.sibling;
            }
            if (!didFindChild) {
              for (child$0 = parentB.child; child$0; ) {
                if (child$0 === a) {
                  didFindChild = true;
                  a = parentB;
                  b = parentA;
                  break;
                }
                if (child$0 === b) {
                  didFindChild = true;
                  b = parentB;
                  a = parentA;
                  break;
                }
                child$0 = child$0.sibling;
              }
              if (!didFindChild) throw Error(formatProdErrorMessage(189));
            }
          }
          if (a.alternate !== b) throw Error(formatProdErrorMessage(190));
        }
        if (3 !== a.tag) throw Error(formatProdErrorMessage(188));
        return a.stateNode.current === a ? fiber : alternate;
      }
      function findCurrentHostFiberImpl(node) {
        var tag = node.tag;
        if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return node;
        for (node = node.child; null !== node; ) {
          tag = findCurrentHostFiberImpl(node);
          if (null !== tag) return tag;
          node = node.sibling;
        }
        return null;
      }
      function traverseVisibleInstancesAndTextInstances(child, searchWithinHosts, fn, a, b, c) {
        for (; null !== child; ) {
          if ((5 === child.tag || 27 === child.tag || 6 === child.tag) && fn(child, a, b, c) || (22 !== child.tag || null === child.memoizedState) && (searchWithinHosts || 5 !== child.tag && 27 !== child.tag) && traverseVisibleInstancesAndTextInstances(
            child.child,
            searchWithinHosts,
            fn,
            a,
            b,
            c
          ))
            return true;
          child = child.sibling;
        }
        return false;
      }
      function getFragmentParentInstanceOrContainerFiber(fiber) {
        for (fiber = fiber.return; null !== fiber; ) {
          if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) return fiber;
          fiber = fiber.return;
        }
        return null;
      }
      function fiberIsPortaledIntoHost(fiber) {
        var foundPortalParent = false;
        for (fiber = fiber.return; null !== fiber; ) {
          4 === fiber.tag && (foundPortalParent = true);
          if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) break;
          fiber = fiber.return;
        }
        return foundPortalParent;
      }
      function getFragmentInstanceOrTextInstanceSiblings(fiber) {
        var result = [null, null], parentHostFiber = getFragmentParentInstanceOrContainerFiber(fiber);
        if (null === parentHostFiber) return result;
        findFragmentInstanceOrTextInstanceSiblings(
          result,
          fiber,
          parentHostFiber.child,
          { foundSelf: false }
        );
        return result;
      }
      function findFragmentInstanceOrTextInstanceSiblings(result, self, child, state) {
        for (; null !== child; ) {
          if (child === self) state.foundSelf = true;
          else if (5 === child.tag || 27 === child.tag || 6 === child.tag) {
            if (state.foundSelf) return result[1] = child, true;
            result[0] = child;
          } else if ((22 !== child.tag || null === child.memoizedState) && findFragmentInstanceOrTextInstanceSiblings(
            result,
            self,
            child.child,
            state
          ))
            return true;
          child = child.sibling;
        }
        return false;
      }
      function getInstanceFromHostFiber(fiber) {
        switch (fiber.tag) {
          case 5:
          case 27:
          case 6:
            return fiber.stateNode;
          case 3:
            return fiber.stateNode.containerInfo;
          default:
            throw Error(formatProdErrorMessage(559));
        }
      }
      var searchTarget = null;
      var searchBoundary = null;
      function isFiberPrecedingCheck(child, target, boundary) {
        return child === boundary ? true : child === target ? (searchTarget = child, true) : false;
      }
      function isFiberFollowingCheck(child, target, boundary) {
        return child === boundary ? (searchBoundary = child, false) : child === target ? (null !== searchBoundary && (searchTarget = child), true) : false;
      }
      function getParentForFragmentAncestors(inst) {
        if (null === inst) return null;
        do
          inst = null === inst ? null : inst.return;
        while (inst && 5 !== inst.tag && 27 !== inst.tag && 3 !== inst.tag);
        return inst ? inst : null;
      }
      function getLowestCommonAncestor(instA, instB, getParent2) {
        for (var depthA = 0, tempA = instA; tempA; tempA = getParent2(tempA)) depthA++;
        tempA = 0;
        for (var tempB = instB; tempB; tempB = getParent2(tempB)) tempA++;
        for (; 0 < depthA - tempA; ) instA = getParent2(instA), depthA--;
        for (; 0 < tempA - depthA; ) instB = getParent2(instB), tempA--;
        for (; depthA--; ) {
          if (instA === instB || null !== instB && instA === instB.alternate)
            return instA;
          instA = getParent2(instA);
          instB = getParent2(instB);
        }
        return null;
      }
      var assign = Object.assign;
      var REACT_LEGACY_ELEMENT_TYPE = Symbol.for("react.element");
      var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
      var REACT_PORTAL_TYPE = Symbol.for("react.portal");
      var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
      var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
      var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
      var REACT_CONSUMER_TYPE = Symbol.for("react.consumer");
      var REACT_CONTEXT_TYPE = Symbol.for("react.context");
      var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
      var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
      var REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list");
      var REACT_MEMO_TYPE = Symbol.for("react.memo");
      var REACT_LAZY_TYPE = Symbol.for("react.lazy");
      Symbol.for("react.scope");
      var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
      var REACT_LEGACY_HIDDEN_TYPE = Symbol.for("react.legacy_hidden");
      Symbol.for("react.tracing_marker");
      var REACT_MEMO_CACHE_SENTINEL = Symbol.for("react.memo_cache_sentinel");
      var REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition");
      var REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable");
      var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
      function getIteratorFn(maybeIterable) {
        if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
        maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
        return "function" === typeof maybeIterable ? maybeIterable : null;
      }
      var REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference");
      function getComponentNameFromType(type) {
        if (null == type) return null;
        if ("function" === typeof type)
          return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
        if ("string" === typeof type) return type;
        switch (type) {
          case REACT_FRAGMENT_TYPE:
            return "Fragment";
          case REACT_PROFILER_TYPE:
            return "Profiler";
          case REACT_STRICT_MODE_TYPE:
            return "StrictMode";
          case REACT_SUSPENSE_TYPE:
            return "Suspense";
          case REACT_SUSPENSE_LIST_TYPE:
            return "SuspenseList";
          case REACT_ACTIVITY_TYPE:
            return "Activity";
          case REACT_VIEW_TRANSITION_TYPE:
            return "ViewTransition";
        }
        if ("object" === typeof type)
          switch (type.$$typeof) {
            case REACT_PORTAL_TYPE:
              return "Portal";
            case REACT_CONTEXT_TYPE:
              return type.displayName || "Context";
            case REACT_CONSUMER_TYPE:
              return (type._context.displayName || "Context") + ".Consumer";
            case REACT_FORWARD_REF_TYPE:
              var innerType = type.render;
              type = type.displayName;
              type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
              return type;
            case REACT_MEMO_TYPE:
              return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
            case REACT_LAZY_TYPE:
              innerType = type._payload;
              type = type._init;
              try {
                return getComponentNameFromType(type(innerType));
              } catch (x) {
              }
          }
        return null;
      }
      var isArrayImpl = Array.isArray;
      var ReactSharedInternals = React11.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
      var ReactDOMSharedInternals = ReactDOM.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
      var sharedNotPendingObject = {
        pending: false,
        data: null,
        method: null,
        action: null
      };
      var valueStack = [];
      var index = -1;
      function createCursor(defaultValue) {
        return { current: defaultValue };
      }
      function pop(cursor) {
        0 > index || (cursor.current = valueStack[index], valueStack[index] = null, index--);
      }
      function push(cursor, value) {
        index++;
        valueStack[index] = cursor.current;
        cursor.current = value;
      }
      var contextStackCursor = createCursor(null);
      var contextFiberStackCursor = createCursor(null);
      var rootInstanceStackCursor = createCursor(null);
      var hostTransitionProviderCursor = createCursor(null);
      function pushHostContainer(fiber, nextRootInstance) {
        push(rootInstanceStackCursor, nextRootInstance);
        push(contextFiberStackCursor, fiber);
        push(contextStackCursor, null);
        switch (nextRootInstance.nodeType) {
          case 9:
          case 11:
            fiber = (fiber = nextRootInstance.documentElement) ? (fiber = fiber.namespaceURI) ? getOwnHostContext(fiber) : 0 : 0;
            break;
          default:
            if (fiber = nextRootInstance.tagName, nextRootInstance = nextRootInstance.namespaceURI)
              nextRootInstance = getOwnHostContext(nextRootInstance), fiber = getChildHostContextProd(nextRootInstance, fiber);
            else
              switch (fiber) {
                case "svg":
                  fiber = 1;
                  break;
                case "math":
                  fiber = 2;
                  break;
                default:
                  fiber = 0;
              }
        }
        pop(contextStackCursor);
        push(contextStackCursor, fiber);
      }
      function popHostContainer() {
        pop(contextStackCursor);
        pop(contextFiberStackCursor);
        pop(rootInstanceStackCursor);
      }
      function pushHostContext(fiber) {
        var stateHook = fiber.memoizedState;
        null !== stateHook && (HostTransitionContext._currentValue = stateHook.memoizedState, push(hostTransitionProviderCursor, fiber));
        stateHook = contextStackCursor.current;
        var JSCompiler_inline_result = getChildHostContextProd(stateHook, fiber.type);
        stateHook !== JSCompiler_inline_result && (push(contextFiberStackCursor, fiber), push(contextStackCursor, JSCompiler_inline_result));
      }
      function popHostContext(fiber) {
        contextFiberStackCursor.current === fiber && (pop(contextStackCursor), pop(contextFiberStackCursor));
        hostTransitionProviderCursor.current === fiber && (pop(hostTransitionProviderCursor), HostTransitionContext._currentValue = sharedNotPendingObject);
      }
      var prefix;
      var suffix;
      function describeBuiltInComponentFrame(name) {
        if (void 0 === prefix)
          try {
            throw Error();
          } catch (x) {
            var match = x.stack.trim().match(/\n( *(at )?)/);
            prefix = match && match[1] || "";
            suffix = -1 < x.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < x.stack.indexOf("@") ? "@unknown:0:0" : "";
          }
        return "\n" + prefix + name + suffix;
      }
      var reentry = false;
      function describeNativeComponentFrame(fn, construct) {
        if (!fn || reentry) return "";
        reentry = true;
        var previousPrepareStackTrace = Error.prepareStackTrace;
        Error.prepareStackTrace = void 0;
        try {
          var RunInRootFrame = {
            DetermineComponentFrameRoot: function() {
              try {
                if (construct) {
                  var Fake = function() {
                    throw Error();
                  };
                  Object.defineProperty(Fake.prototype, "props", {
                    set: function() {
                      throw Error();
                    }
                  });
                  if ("object" === typeof Reflect && Reflect.construct) {
                    try {
                      Reflect.construct(Fake, []);
                    } catch (x) {
                      var control = x;
                    }
                    Reflect.construct(fn, [], Fake);
                  } else {
                    try {
                      Fake.call();
                    } catch (x$1) {
                      control = x$1;
                    }
                    Fake = false;
                    try {
                      var prevProps = Object.getOwnPropertyDescriptor(
                        fn.prototype,
                        "props"
                      );
                      Object.defineProperty(fn.prototype, "props", {
                        configurable: true,
                        set: function() {
                          throw Error();
                        }
                      });
                      Fake = true;
                      new fn();
                    } finally {
                      Fake && (void 0 !== prevProps ? Object.defineProperty(fn.prototype, "props", prevProps) : delete fn.prototype.props);
                    }
                  }
                } else {
                  try {
                    throw Error();
                  } catch (x$2) {
                    control = x$2;
                  }
                  (Fake = fn()) && "function" === typeof Fake.catch && Fake.catch(function() {
                  });
                }
              } catch (sample) {
                if (sample && control && "string" === typeof sample.stack)
                  return [sample.stack, control.stack];
              }
              return [null, null];
            }
          };
          RunInRootFrame.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
          var namePropDescriptor = Object.getOwnPropertyDescriptor(
            RunInRootFrame.DetermineComponentFrameRoot,
            "name"
          );
          namePropDescriptor && namePropDescriptor.configurable && Object.defineProperty(
            RunInRootFrame.DetermineComponentFrameRoot,
            "name",
            { value: "DetermineComponentFrameRoot" }
          );
          var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(), sampleStack = _RunInRootFrame$Deter[0], controlStack = _RunInRootFrame$Deter[1];
          if (sampleStack && controlStack) {
            var sampleLines = sampleStack.split("\n"), controlLines = controlStack.split("\n");
            for (namePropDescriptor = RunInRootFrame = 0; RunInRootFrame < sampleLines.length && !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot"); )
              RunInRootFrame++;
            for (; namePropDescriptor < controlLines.length && !controlLines[namePropDescriptor].includes(
              "DetermineComponentFrameRoot"
            ); )
              namePropDescriptor++;
            if (RunInRootFrame === sampleLines.length || namePropDescriptor === controlLines.length)
              for (RunInRootFrame = sampleLines.length - 1, namePropDescriptor = controlLines.length - 1; 1 <= RunInRootFrame && 0 <= namePropDescriptor && sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]; )
                namePropDescriptor--;
            for (; 1 <= RunInRootFrame && 0 <= namePropDescriptor; RunInRootFrame--, namePropDescriptor--)
              if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
                if (1 !== RunInRootFrame || 1 !== namePropDescriptor) {
                  do
                    if (RunInRootFrame--, namePropDescriptor--, 0 > namePropDescriptor || sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
                      var frame = "\n" + sampleLines[RunInRootFrame].replace(" at new ", " at ");
                      fn.displayName && frame.includes("<anonymous>") && (frame = frame.replace("<anonymous>", fn.displayName));
                      return frame;
                    }
                  while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
                }
                break;
              }
          }
        } finally {
          reentry = false, Error.prepareStackTrace = previousPrepareStackTrace;
        }
        return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "") ? describeBuiltInComponentFrame(previousPrepareStackTrace) : "";
      }
      function describeFiber(fiber, childFiber) {
        switch (fiber.tag) {
          case 26:
          case 27:
          case 5:
            return describeBuiltInComponentFrame(fiber.type);
          case 16:
            return describeBuiltInComponentFrame("Lazy");
          case 13:
            return fiber.child !== childFiber && null !== childFiber ? describeBuiltInComponentFrame("Suspense Fallback") : describeBuiltInComponentFrame("Suspense");
          case 19:
            return describeBuiltInComponentFrame("SuspenseList");
          case 0:
          case 15:
            return describeNativeComponentFrame(fiber.type, false);
          case 11:
            return describeNativeComponentFrame(fiber.type.render, false);
          case 1:
            return describeNativeComponentFrame(fiber.type, true);
          case 31:
            return describeBuiltInComponentFrame("Activity");
          case 30:
            return describeBuiltInComponentFrame("ViewTransition");
          default:
            return "";
        }
      }
      function getStackByFiberInDevAndProd(workInProgress2) {
        try {
          var info = "", previous = null;
          do
            info += describeFiber(workInProgress2, previous), previous = workInProgress2, workInProgress2 = workInProgress2.return;
          while (workInProgress2);
          return info;
        } catch (x) {
          return "\nError generating stack: " + x.message + "\n" + x.stack;
        }
      }
      var hasOwnProperty = Object.prototype.hasOwnProperty;
      var scheduleCallback$3 = Scheduler.unstable_scheduleCallback;
      var cancelCallback$1 = Scheduler.unstable_cancelCallback;
      var shouldYield = Scheduler.unstable_shouldYield;
      var requestPaint = Scheduler.unstable_requestPaint;
      var now = Scheduler.unstable_now;
      var getCurrentPriorityLevel = Scheduler.unstable_getCurrentPriorityLevel;
      var ImmediatePriority = Scheduler.unstable_ImmediatePriority;
      var UserBlockingPriority = Scheduler.unstable_UserBlockingPriority;
      var NormalPriority$1 = Scheduler.unstable_NormalPriority;
      var LowPriority = Scheduler.unstable_LowPriority;
      var IdlePriority = Scheduler.unstable_IdlePriority;
      var log$1 = Scheduler.log;
      var unstable_setDisableYieldValue = Scheduler.unstable_setDisableYieldValue;
      var rendererID = null;
      var injectedHook = null;
      function setIsStrictModeForDevtools(newIsStrictMode) {
        "function" === typeof log$1 && unstable_setDisableYieldValue(newIsStrictMode);
        if (injectedHook && "function" === typeof injectedHook.setStrictMode)
          try {
            injectedHook.setStrictMode(rendererID, newIsStrictMode);
          } catch (err) {
          }
      }
      var clz32 = Math.clz32 ? Math.clz32 : clz32Fallback;
      var log = Math.log;
      var LN2 = Math.LN2;
      function clz32Fallback(x) {
        x >>>= 0;
        return 0 === x ? 32 : 31 - (log(x) / LN2 | 0) | 0;
      }
      var nextTransitionUpdateLane = 256;
      var nextTransitionDeferredLane = 262144;
      var nextRetryLane = 4194304;
      function getHighestPriorityLanes(lanes) {
        var pendingSyncLanes = lanes & 42;
        if (0 !== pendingSyncLanes) return pendingSyncLanes;
        switch (lanes & -lanes) {
          case 1:
            return 1;
          case 2:
            return 2;
          case 4:
            return 4;
          case 8:
            return 8;
          case 16:
            return 16;
          case 32:
            return 32;
          case 64:
            return 64;
          case 128:
            return 128;
          case 256:
          case 512:
          case 1024:
          case 2048:
          case 4096:
          case 8192:
          case 16384:
          case 32768:
          case 65536:
          case 131072:
            return lanes & -lanes;
          case 262144:
          case 524288:
          case 1048576:
          case 2097152:
            return lanes & 3932160;
          case 4194304:
          case 8388608:
          case 16777216:
          case 33554432:
            return lanes & 62914560;
          case 67108864:
            return 67108864;
          case 134217728:
            return 134217728;
          case 268435456:
            return 268435456;
          case 536870912:
            return 536870912;
          case 1073741824:
            return 0;
          default:
            return lanes;
        }
      }
      function getNextLanes(root2, wipLanes, rootHasPendingCommit) {
        var pendingLanes = root2.pendingLanes;
        if (0 === pendingLanes) return 0;
        var nextLanes = 0, suspendedLanes = root2.suspendedLanes, pingedLanes = root2.pingedLanes;
        root2 = root2.warmLanes;
        var nonIdlePendingLanes = pendingLanes & 134217727;
        0 !== nonIdlePendingLanes ? (pendingLanes = nonIdlePendingLanes & ~suspendedLanes, 0 !== pendingLanes ? nextLanes = getHighestPriorityLanes(pendingLanes) : (pingedLanes &= nonIdlePendingLanes, 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = nonIdlePendingLanes & ~root2, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))))) : (nonIdlePendingLanes = pendingLanes & ~suspendedLanes, 0 !== nonIdlePendingLanes ? nextLanes = getHighestPriorityLanes(nonIdlePendingLanes) : 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = pendingLanes & ~root2, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))));
        return 0 === nextLanes ? 0 : 0 !== wipLanes && wipLanes !== nextLanes && 0 === (wipLanes & suspendedLanes) && (suspendedLanes = nextLanes & -nextLanes, rootHasPendingCommit = wipLanes & -wipLanes, suspendedLanes >= rootHasPendingCommit || 32 === suspendedLanes && 0 !== (rootHasPendingCommit & 4194048)) ? wipLanes : nextLanes;
      }
      function checkIfRootIsPrerendering(root2, renderLanes2) {
        return 0 === (root2.pendingLanes & ~(root2.suspendedLanes & ~root2.pingedLanes) & renderLanes2);
      }
      function getEntangledLanes(root2, renderLanes2) {
        0 !== (renderLanes2 & 8) && (renderLanes2 |= renderLanes2 & 32);
        var allEntangledLanes = root2.entangledLanes;
        if (0 !== allEntangledLanes)
          for (root2 = root2.entanglements, allEntangledLanes &= renderLanes2; 0 < allEntangledLanes; ) {
            var index$4 = 31 - clz32(allEntangledLanes), lane = 1 << index$4;
            renderLanes2 |= root2[index$4];
            allEntangledLanes &= ~lane;
          }
        return renderLanes2;
      }
      function computeExpirationTime(lane, currentTime) {
        switch (lane) {
          case 1:
          case 2:
          case 4:
          case 8:
          case 64:
            return currentTime + 250;
          case 16:
          case 32:
          case 128:
          case 256:
          case 512:
          case 1024:
          case 2048:
          case 4096:
          case 8192:
          case 16384:
          case 32768:
          case 65536:
          case 131072:
          case 262144:
          case 524288:
          case 1048576:
          case 2097152:
            return currentTime + 5e3;
          case 4194304:
          case 8388608:
          case 16777216:
          case 33554432:
            return -1;
          case 67108864:
          case 134217728:
          case 268435456:
          case 536870912:
          case 1073741824:
            return -1;
          default:
            return -1;
        }
      }
      function claimNextRetryLane() {
        var lane = nextRetryLane;
        nextRetryLane <<= 1;
        0 === (nextRetryLane & 62914560) && (nextRetryLane = 4194304);
        return lane;
      }
      function createLaneMap(initial) {
        for (var laneMap = [], i = 0; 31 > i; i++) laneMap.push(initial);
        return laneMap;
      }
      function markRootUpdated$1(root2, updateLane) {
        root2.pendingLanes |= updateLane;
        268435456 !== updateLane && (root2.suspendedLanes = 0, root2.pingedLanes = 0, root2.warmLanes = 0);
      }
      function markRootFinished(root2, finishedLanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes) {
        var previouslyPendingLanes = root2.pendingLanes;
        root2.pendingLanes = remainingLanes;
        root2.suspendedLanes = 0;
        root2.pingedLanes = 0;
        root2.warmLanes = 0;
        root2.expiredLanes &= remainingLanes;
        root2.entangledLanes &= remainingLanes;
        root2.errorRecoveryDisabledLanes &= remainingLanes;
        root2.shellSuspendCounter = 0;
        var entanglements = root2.entanglements, expirationTimes = root2.expirationTimes, hiddenUpdates = root2.hiddenUpdates;
        for (remainingLanes = previouslyPendingLanes & ~remainingLanes; 0 < remainingLanes; ) {
          var index$7 = 31 - clz32(remainingLanes), lane = 1 << index$7;
          entanglements[index$7] = 0;
          expirationTimes[index$7] = -1;
          var hiddenUpdatesForLane = hiddenUpdates[index$7];
          if (null !== hiddenUpdatesForLane)
            for (hiddenUpdates[index$7] = null, index$7 = 0; index$7 < hiddenUpdatesForLane.length; index$7++) {
              var update = hiddenUpdatesForLane[index$7];
              null !== update && (update.lane &= -536870913);
            }
          remainingLanes &= ~lane;
        }
        0 !== spawnedLane && markSpawnedDeferredLane(root2, spawnedLane, 0);
        0 !== suspendedRetryLanes && 0 === updatedLanes && 0 !== root2.tag && (root2.suspendedLanes |= suspendedRetryLanes & ~(previouslyPendingLanes & ~finishedLanes));
      }
      function markSpawnedDeferredLane(root2, spawnedLane, entangledLanes) {
        root2.pendingLanes |= spawnedLane;
        root2.suspendedLanes &= ~spawnedLane;
        var spawnedLaneIndex = 31 - clz32(spawnedLane);
        root2.entangledLanes |= spawnedLane;
        root2.entanglements[spawnedLaneIndex] = root2.entanglements[spawnedLaneIndex] | 1073741824 | entangledLanes & 261930;
      }
      function markRootEntangled(root2, entangledLanes) {
        var rootEntangledLanes = root2.entangledLanes |= entangledLanes;
        for (root2 = root2.entanglements; rootEntangledLanes; ) {
          var index$8 = 31 - clz32(rootEntangledLanes), lane = 1 << index$8;
          lane & entangledLanes | root2[index$8] & entangledLanes && (root2[index$8] |= entangledLanes);
          rootEntangledLanes &= ~lane;
        }
      }
      function getBumpedLaneForHydration(root2, renderLanes2) {
        var renderLane = renderLanes2 & -renderLanes2;
        renderLane = 0 !== (renderLane & 42) ? 1 : getBumpedLaneForHydrationByLane(renderLane);
        return 0 !== (renderLane & (root2.suspendedLanes | renderLanes2)) ? 0 : renderLane;
      }
      function getBumpedLaneForHydrationByLane(lane) {
        switch (lane) {
          case 2:
            lane = 1;
            break;
          case 8:
            lane = 4;
            break;
          case 32:
            lane = 16;
            break;
          case 256:
          case 512:
          case 1024:
          case 2048:
          case 4096:
          case 8192:
          case 16384:
          case 32768:
          case 65536:
          case 131072:
          case 262144:
          case 524288:
          case 1048576:
          case 2097152:
          case 4194304:
          case 8388608:
          case 16777216:
          case 33554432:
            lane = 128;
            break;
          case 268435456:
            lane = 134217728;
            break;
          default:
            lane = 0;
        }
        return lane;
      }
      function lanesToEventPriority(lanes) {
        lanes &= -lanes;
        return 2 < lanes ? 8 < lanes ? 0 !== (lanes & 134217727) ? 32 : 268435456 : 8 : 2;
      }
      function resolveUpdatePriority() {
        var updatePriority = ReactDOMSharedInternals.p;
        if (0 !== updatePriority) return updatePriority;
        updatePriority = window.event;
        return void 0 === updatePriority ? 32 : getEventPriority(updatePriority.type);
      }
      function runWithPriority(priority, fn) {
        var previousPriority = ReactDOMSharedInternals.p;
        try {
          return ReactDOMSharedInternals.p = priority, fn();
        } finally {
          ReactDOMSharedInternals.p = previousPriority;
        }
      }
      var randomKey = Math.random().toString(36).slice(2);
      var internalInstanceKey = "__reactFiber$" + randomKey;
      var internalPropsKey = "__reactProps$" + randomKey;
      var internalContainerInstanceKey = "__reactContainer$" + randomKey;
      var internalEventHandlersKey = "__reactEvents$" + randomKey;
      var internalEventHandlerListenersKey = "__reactListeners$" + randomKey;
      var internalEventHandlesSetKey = "__reactHandles$" + randomKey;
      var internalRootNodeResourcesKey = "__reactResources$" + randomKey;
      var internalHoistableMarker = "__reactMarker$" + randomKey;
      var internalLoadPendingKey = "__reactLoad$" + randomKey;
      function detachDeletedInstance(node) {
        delete node[internalInstanceKey];
        delete node[internalPropsKey];
        delete node[internalEventHandlerListenersKey];
        delete node[internalEventHandlesSetKey];
      }
      function getClosestInstanceFromNode(targetNode) {
        var targetInst;
        if (targetInst = targetNode[internalInstanceKey]) return targetInst;
        for (var parentNode = targetNode.parentNode; parentNode; ) {
          if (targetInst = parentNode[internalContainerInstanceKey] || parentNode[internalInstanceKey]) {
            parentNode = targetInst.alternate;
            if (null !== targetInst.child || null !== parentNode && null !== parentNode.child)
              for (targetNode = getParentHydrationBoundary(targetNode); null !== targetNode; ) {
                if (parentNode = targetNode[internalInstanceKey]) return parentNode;
                targetNode = getParentHydrationBoundary(targetNode);
              }
            return targetInst;
          }
          targetNode = parentNode;
          parentNode = targetNode.parentNode;
        }
        return null;
      }
      function getInstanceFromNode(node) {
        if (node = node[internalInstanceKey] || node[internalContainerInstanceKey]) {
          var tag = node.tag;
          if (5 === tag || 6 === tag || 13 === tag || 31 === tag || 26 === tag || 27 === tag || 3 === tag)
            return node;
        }
        return null;
      }
      function getNodeFromInstance(inst) {
        var tag = inst.tag;
        if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return inst.stateNode;
        throw Error(formatProdErrorMessage(33));
      }
      function getResourcesFromRoot(root2) {
        var resources = root2[internalRootNodeResourcesKey];
        resources || (resources = root2[internalRootNodeResourcesKey] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() });
        return resources;
      }
      function markNodeAsHoistable(node) {
        node[internalHoistableMarker] = true;
      }
      function clearPendingLoadOnNode(node) {
        node[internalLoadPendingKey] = void 0;
      }
      var allNativeEvents = /* @__PURE__ */ new Set();
      var registrationNameDependencies = {};
      function registerTwoPhaseEvent(registrationName, dependencies) {
        registerDirectEvent(registrationName, dependencies);
        registerDirectEvent(registrationName + "Capture", dependencies);
      }
      function registerDirectEvent(registrationName, dependencies) {
        registrationNameDependencies[registrationName] = dependencies;
        for (registrationName = 0; registrationName < dependencies.length; registrationName++)
          allNativeEvents.add(dependencies[registrationName]);
      }
      var VALID_ATTRIBUTE_NAME_REGEX = RegExp(
        "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
      );
      var illegalAttributeNameCache = {};
      var validatedAttributeNameCache = {};
      function isAttributeNameSafe(attributeName) {
        if (hasOwnProperty.call(validatedAttributeNameCache, attributeName))
          return true;
        if (hasOwnProperty.call(illegalAttributeNameCache, attributeName)) return false;
        if (VALID_ATTRIBUTE_NAME_REGEX.test(attributeName))
          return validatedAttributeNameCache[attributeName] = true;
        illegalAttributeNameCache[attributeName] = true;
        return false;
      }
      var viewTransitionMutationContext = false;
      function pushMutationContext() {
        var prev = viewTransitionMutationContext;
        viewTransitionMutationContext = false;
        return prev;
      }
      function setValueForAttribute(node, name, value) {
        if (isAttributeNameSafe(name))
          if (null === value) node.removeAttribute(name);
          else {
            switch (typeof value) {
              case "undefined":
              case "function":
              case "symbol":
                node.removeAttribute(name);
                return;
              case "boolean":
                var prefix$10 = name.toLowerCase().slice(0, 5);
                if ("data-" !== prefix$10 && "aria-" !== prefix$10) {
                  node.removeAttribute(name);
                  return;
                }
            }
            node.setAttribute(name, value);
          }
      }
      function setValueForKnownAttribute(node, name, value) {
        if (null === value) node.removeAttribute(name);
        else {
          switch (typeof value) {
            case "undefined":
            case "function":
            case "symbol":
            case "boolean":
              node.removeAttribute(name);
              return;
          }
          node.setAttribute(name, value);
        }
      }
      function setValueForNamespacedAttribute(node, namespace, name, value) {
        if (null === value) node.removeAttribute(name);
        else {
          switch (typeof value) {
            case "undefined":
            case "function":
            case "symbol":
            case "boolean":
              node.removeAttribute(name);
              return;
          }
          node.setAttributeNS(namespace, name, value);
        }
      }
      function getToStringValue(value) {
        switch (typeof value) {
          case "bigint":
          case "boolean":
          case "number":
          case "string":
          case "undefined":
            return value;
          case "object":
            return value;
          default:
            return "";
        }
      }
      function isCheckable(elem) {
        var type = elem.type;
        return (elem = elem.nodeName) && "input" === elem.toLowerCase() && ("checkbox" === type || "radio" === type);
      }
      function trackValueOnNode(node, valueField, currentValue) {
        var descriptor = Object.getOwnPropertyDescriptor(
          node.constructor.prototype,
          valueField
        );
        if (!node.hasOwnProperty(valueField) && "undefined" !== typeof descriptor && "function" === typeof descriptor.get && "function" === typeof descriptor.set) {
          var get = descriptor.get, set = descriptor.set;
          Object.defineProperty(node, valueField, {
            configurable: true,
            get: function() {
              return get.call(this);
            },
            set: function(value) {
              currentValue = "" + value;
              set.call(this, value);
            }
          });
          Object.defineProperty(node, valueField, {
            enumerable: descriptor.enumerable
          });
          return {
            getValue: function() {
              return currentValue;
            },
            setValue: function(value) {
              currentValue = "" + value;
            },
            stopTracking: function() {
              node._valueTracker = null;
              delete node[valueField];
            }
          };
        }
      }
      function track(node) {
        if (!node._valueTracker) {
          var valueField = isCheckable(node) ? "checked" : "value";
          node._valueTracker = trackValueOnNode(
            node,
            valueField,
            "" + node[valueField]
          );
        }
      }
      function updateValueIfChanged(node) {
        if (!node) return false;
        var tracker = node._valueTracker;
        if (!tracker) return true;
        var lastValue = tracker.getValue();
        var value = "";
        node && (value = isCheckable(node) ? node.checked ? "true" : "false" : node.value);
        node = value;
        return node !== lastValue ? (tracker.setValue(node), true) : false;
      }
      var escapeSelectorAttributeValueInsideDoubleQuotesRegex = /[\n"\\]/g;
      function escapeSelectorAttributeValueInsideDoubleQuotes(value) {
        return value.replace(
          escapeSelectorAttributeValueInsideDoubleQuotesRegex,
          function(ch) {
            return "\\" + ch.charCodeAt(0).toString(16) + " ";
          }
        );
      }
      function updateInput(element, value, defaultValue, lastDefaultValue, checked, defaultChecked, type, name) {
        element.name = "";
        null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type ? element.type = type : element.removeAttribute("type");
        if (null != value)
          if ("number" === type) {
            if (0 === value && "" === element.value || element.value != value)
              element.value = "" + getToStringValue(value);
          } else
            element.value !== "" + getToStringValue(value) && (element.value = "" + getToStringValue(value));
        else
          "submit" !== type && "reset" !== type || element.removeAttribute("value");
        null != value ? "number" === type && element.value == value ? setDefaultValue(element, getToStringValue(element.value)) : setDefaultValue(element, getToStringValue(value)) : null != defaultValue ? setDefaultValue(element, getToStringValue(defaultValue)) : null != lastDefaultValue && element.removeAttribute("value");
        null == checked && null != defaultChecked && (element.defaultChecked = !!defaultChecked);
        null != checked && (element.checked = checked && "function" !== typeof checked && "symbol" !== typeof checked);
        null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name ? element.name = "" + getToStringValue(name) : element.removeAttribute("name");
      }
      function initInput(element, value, defaultValue, checked, defaultChecked, type, name, isHydrating2) {
        null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type && (element.type = type);
        if (null != value || null != defaultValue) {
          if (!("submit" !== type && "reset" !== type || void 0 !== value && null !== value)) {
            track(element);
            return;
          }
          defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
          value = null != value ? "" + getToStringValue(value) : defaultValue;
          isHydrating2 || value === element.value || (element.value = value);
          element.defaultValue = value;
        }
        checked = null != checked ? checked : defaultChecked;
        checked = "function" !== typeof checked && "symbol" !== typeof checked && !!checked;
        element.checked = isHydrating2 ? element.checked : !!checked;
        element.defaultChecked = !!checked;
        null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name && (element.name = name);
        track(element);
      }
      function setDefaultValue(node, value) {
        node.defaultValue !== "" + value && (node.defaultValue = "" + value);
      }
      function updateOptions(node, multiple, propValue, setDefaultSelected) {
        node = node.options;
        if (multiple) {
          multiple = {};
          for (var i = 0; i < propValue.length; i++)
            multiple["$" + propValue[i]] = true;
          for (propValue = 0; propValue < node.length; propValue++)
            i = multiple.hasOwnProperty("$" + node[propValue].value), node[propValue].selected !== i && (node[propValue].selected = i), i && setDefaultSelected && (node[propValue].defaultSelected = true);
        } else {
          propValue = "" + getToStringValue(propValue);
          multiple = null;
          for (i = 0; i < node.length; i++) {
            if (node[i].value === propValue) {
              node[i].selected = true;
              setDefaultSelected && (node[i].defaultSelected = true);
              return;
            }
            null !== multiple || node[i].disabled || (multiple = node[i]);
          }
          null !== multiple && (multiple.selected = true);
        }
      }
      function updateTextarea(element, value, defaultValue) {
        if (null != value && (value = "" + getToStringValue(value), value !== element.value && (element.value = value), null == defaultValue)) {
          element.defaultValue !== value && (element.defaultValue = value);
          return;
        }
        element.defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
      }
      function initTextarea(element, value, defaultValue, children) {
        if (null == value) {
          if (null != children) {
            if (null != defaultValue) throw Error(formatProdErrorMessage(92));
            if (isArrayImpl(children)) {
              if (1 < children.length) throw Error(formatProdErrorMessage(93));
              children = children[0];
            }
            defaultValue = children;
          }
          null == defaultValue && (defaultValue = "");
          value = defaultValue;
        }
        defaultValue = getToStringValue(value);
        element.defaultValue = defaultValue;
        children = element.textContent;
        children === defaultValue && "" !== children && null !== children && (element.value = children);
        track(element);
      }
      function setTextContent(node, text) {
        if (text) {
          var firstChild = node.firstChild;
          if (firstChild && firstChild === node.lastChild && 3 === firstChild.nodeType) {
            firstChild.nodeValue = text;
            return;
          }
        }
        node.textContent = text;
      }
      var unitlessNumbers = new Set(
        "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
          " "
        )
      );
      function setValueForStyle(style2, styleName, value) {
        var isCustomProperty = 0 === styleName.indexOf("--");
        null == value || "boolean" === typeof value || "" === value ? isCustomProperty ? style2.setProperty(styleName, "") : "float" === styleName ? style2.cssFloat = "" : style2[styleName] = "" : isCustomProperty ? style2.setProperty(styleName, value) : "number" !== typeof value || 0 === value || unitlessNumbers.has(styleName) ? "float" === styleName ? style2.cssFloat = value : style2[styleName] = ("" + value).trim() : style2[styleName] = value + "px";
      }
      function setValueForStyles(node, styles, prevStyles) {
        if (null != styles && "object" !== typeof styles)
          throw Error(formatProdErrorMessage(62));
        node = node.style;
        if (null != prevStyles) {
          for (var styleName in prevStyles)
            !prevStyles.hasOwnProperty(styleName) || null != styles && styles.hasOwnProperty(styleName) || (0 === styleName.indexOf("--") ? node.setProperty(styleName, "") : "float" === styleName ? node.cssFloat = "" : node[styleName] = "", viewTransitionMutationContext = true);
          for (var styleName$16 in styles)
            styleName = styles[styleName$16], styles.hasOwnProperty(styleName$16) && prevStyles[styleName$16] !== styleName && (setValueForStyle(node, styleName$16, styleName), viewTransitionMutationContext = true);
        } else
          for (var styleName$17 in styles)
            styles.hasOwnProperty(styleName$17) && setValueForStyle(node, styleName$17, styles[styleName$17]);
      }
      function isCustomElement(tagName) {
        if (-1 === tagName.indexOf("-")) return false;
        switch (tagName) {
          case "annotation-xml":
          case "color-profile":
          case "font-face":
          case "font-face-src":
          case "font-face-uri":
          case "font-face-format":
          case "font-face-name":
          case "missing-glyph":
            return false;
          default:
            return true;
        }
      }
      var aliases = /* @__PURE__ */ new Map([
        ["acceptCharset", "accept-charset"],
        ["htmlFor", "for"],
        ["httpEquiv", "http-equiv"],
        ["crossOrigin", "crossorigin"],
        ["accentHeight", "accent-height"],
        ["alignmentBaseline", "alignment-baseline"],
        ["arabicForm", "arabic-form"],
        ["baselineShift", "baseline-shift"],
        ["capHeight", "cap-height"],
        ["clipPath", "clip-path"],
        ["clipRule", "clip-rule"],
        ["colorInterpolation", "color-interpolation"],
        ["colorInterpolationFilters", "color-interpolation-filters"],
        ["colorProfile", "color-profile"],
        ["colorRendering", "color-rendering"],
        ["dominantBaseline", "dominant-baseline"],
        ["enableBackground", "enable-background"],
        ["fillOpacity", "fill-opacity"],
        ["fillRule", "fill-rule"],
        ["floodColor", "flood-color"],
        ["floodOpacity", "flood-opacity"],
        ["fontFamily", "font-family"],
        ["fontSize", "font-size"],
        ["fontSizeAdjust", "font-size-adjust"],
        ["fontStretch", "font-stretch"],
        ["fontStyle", "font-style"],
        ["fontVariant", "font-variant"],
        ["fontWeight", "font-weight"],
        ["glyphName", "glyph-name"],
        ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
        ["glyphOrientationVertical", "glyph-orientation-vertical"],
        ["horizAdvX", "horiz-adv-x"],
        ["horizOriginX", "horiz-origin-x"],
        ["imageRendering", "image-rendering"],
        ["letterSpacing", "letter-spacing"],
        ["lightingColor", "lighting-color"],
        ["markerEnd", "marker-end"],
        ["markerMid", "marker-mid"],
        ["markerStart", "marker-start"],
        ["maskType", "mask-type"],
        ["overlinePosition", "overline-position"],
        ["overlineThickness", "overline-thickness"],
        ["paintOrder", "paint-order"],
        ["panose-1", "panose-1"],
        ["pointerEvents", "pointer-events"],
        ["renderingIntent", "rendering-intent"],
        ["shapeRendering", "shape-rendering"],
        ["stopColor", "stop-color"],
        ["stopOpacity", "stop-opacity"],
        ["strikethroughPosition", "strikethrough-position"],
        ["strikethroughThickness", "strikethrough-thickness"],
        ["strokeDasharray", "stroke-dasharray"],
        ["strokeDashoffset", "stroke-dashoffset"],
        ["strokeLinecap", "stroke-linecap"],
        ["strokeLinejoin", "stroke-linejoin"],
        ["strokeMiterlimit", "stroke-miterlimit"],
        ["strokeOpacity", "stroke-opacity"],
        ["strokeWidth", "stroke-width"],
        ["textAnchor", "text-anchor"],
        ["textDecoration", "text-decoration"],
        ["textRendering", "text-rendering"],
        ["transformOrigin", "transform-origin"],
        ["underlinePosition", "underline-position"],
        ["underlineThickness", "underline-thickness"],
        ["unicodeBidi", "unicode-bidi"],
        ["unicodeRange", "unicode-range"],
        ["unitsPerEm", "units-per-em"],
        ["vAlphabetic", "v-alphabetic"],
        ["vHanging", "v-hanging"],
        ["vIdeographic", "v-ideographic"],
        ["vMathematical", "v-mathematical"],
        ["vectorEffect", "vector-effect"],
        ["vertAdvY", "vert-adv-y"],
        ["vertOriginX", "vert-origin-x"],
        ["vertOriginY", "vert-origin-y"],
        ["wordSpacing", "word-spacing"],
        ["writingMode", "writing-mode"],
        ["xmlnsXlink", "xmlns:xlink"],
        ["xHeight", "x-height"]
      ]);
      var isJavaScriptProtocol = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
      function sanitizeURL(url) {
        return isJavaScriptProtocol.test("" + url) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : url;
      }
      function noop$1() {
      }
      var currentReplayingEvent = null;
      function getEventTarget(nativeEvent) {
        nativeEvent = nativeEvent.target || nativeEvent.srcElement || window;
        nativeEvent.correspondingUseElement && (nativeEvent = nativeEvent.correspondingUseElement);
        return 3 === nativeEvent.nodeType ? nativeEvent.parentNode : nativeEvent;
      }
      var restoreTarget = null;
      var restoreQueue = null;
      function restoreStateOfTarget(target) {
        var internalInstance = getInstanceFromNode(target);
        if (internalInstance && (target = internalInstance.stateNode)) {
          var props = target[internalPropsKey] || null;
          a: switch (target = internalInstance.stateNode, internalInstance.type) {
            case "input":
              updateInput(
                target,
                props.value,
                props.defaultValue,
                props.defaultValue,
                props.checked,
                props.defaultChecked,
                props.type,
                props.name
              );
              internalInstance = props.name;
              if ("radio" === props.type && null != internalInstance) {
                for (props = target; props.parentNode; ) props = props.parentNode;
                props = props.querySelectorAll(
                  'input[name="' + escapeSelectorAttributeValueInsideDoubleQuotes(
                    "" + internalInstance
                  ) + '"][type="radio"]'
                );
                for (internalInstance = 0; internalInstance < props.length; internalInstance++) {
                  var otherNode = props[internalInstance];
                  if (otherNode !== target && otherNode.form === target.form) {
                    var otherProps = otherNode[internalPropsKey] || null;
                    if (!otherProps) throw Error(formatProdErrorMessage(90));
                    updateInput(
                      otherNode,
                      otherProps.value,
                      otherProps.defaultValue,
                      otherProps.defaultValue,
                      otherProps.checked,
                      otherProps.defaultChecked,
                      otherProps.type,
                      otherProps.name
                    );
                  }
                }
                for (internalInstance = 0; internalInstance < props.length; internalInstance++)
                  otherNode = props[internalInstance], otherNode.form === target.form && updateValueIfChanged(otherNode);
              }
              break a;
            case "textarea":
              updateTextarea(target, props.value, props.defaultValue);
              break a;
            case "select":
              internalInstance = props.value, null != internalInstance && updateOptions(target, !!props.multiple, internalInstance, false);
          }
        }
      }
      var isInsideEventHandler = false;
      function batchedUpdates$1(fn, a, b) {
        if (isInsideEventHandler) return fn(a, b);
        isInsideEventHandler = true;
        try {
          var JSCompiler_inline_result = fn(a);
          return JSCompiler_inline_result;
        } finally {
          if (isInsideEventHandler = false, null !== restoreTarget || null !== restoreQueue) {
            if (flushSyncWork$1(), restoreTarget && (a = restoreTarget, fn = restoreQueue, restoreQueue = restoreTarget = null, restoreStateOfTarget(a), fn))
              for (a = 0; a < fn.length; a++) restoreStateOfTarget(fn[a]);
          }
        }
      }
      function getListener(inst, registrationName) {
        var stateNode = inst.stateNode;
        if (null === stateNode) return null;
        var props = stateNode[internalPropsKey] || null;
        if (null === props) return null;
        stateNode = props[registrationName];
        a: switch (registrationName) {
          case "onClick":
          case "onClickCapture":
          case "onDoubleClick":
          case "onDoubleClickCapture":
          case "onMouseDown":
          case "onMouseDownCapture":
          case "onMouseMove":
          case "onMouseMoveCapture":
          case "onMouseUp":
          case "onMouseUpCapture":
          case "onMouseEnter":
            (props = !props.disabled) || (inst = inst.type, props = !("button" === inst || "input" === inst || "select" === inst || "textarea" === inst));
            inst = !props;
            break a;
          default:
            inst = false;
        }
        if (inst) return null;
        if (stateNode && "function" !== typeof stateNode)
          throw Error(
            formatProdErrorMessage(231, registrationName, typeof stateNode)
          );
        return stateNode;
      }
      var canUseDOM = !("undefined" === typeof window || "undefined" === typeof window.document || "undefined" === typeof window.document.createElement);
      var passiveBrowserEventsSupported = false;
      if (canUseDOM)
        try {
          options = {};
          Object.defineProperty(options, "passive", {
            get: function() {
              passiveBrowserEventsSupported = true;
            }
          });
          window.addEventListener("test", options, options);
          window.removeEventListener("test", options, options);
        } catch (e) {
          passiveBrowserEventsSupported = false;
        }
      var options;
      var root = null;
      var startText = null;
      var fallbackText = null;
      function getData() {
        if (fallbackText) return fallbackText;
        var start, startValue = startText, startLength = startValue.length, end, endValue = "value" in root ? root.value : root.textContent, endLength = endValue.length;
        for (start = 0; start < startLength && startValue[start] === endValue[start]; start++) ;
        var minEnd = startLength - start;
        for (end = 1; end <= minEnd && startValue[startLength - end] === endValue[endLength - end]; end++) ;
        return fallbackText = endValue.slice(start, 1 < end ? 1 - end : void 0);
      }
      function getEventCharCode(nativeEvent) {
        var keyCode = nativeEvent.keyCode;
        "charCode" in nativeEvent ? (nativeEvent = nativeEvent.charCode, 0 === nativeEvent && 13 === keyCode && (nativeEvent = 13)) : nativeEvent = keyCode;
        10 === nativeEvent && (nativeEvent = 13);
        return 32 <= nativeEvent || 13 === nativeEvent ? nativeEvent : 0;
      }
      function functionThatReturnsTrue() {
        return true;
      }
      function functionThatReturnsFalse() {
        return false;
      }
      function createSyntheticEvent(Interface) {
        function SyntheticBaseEvent(reactName, reactEventType, targetInst, nativeEvent, nativeEventTarget) {
          this._reactName = reactName;
          this._targetInst = targetInst;
          this.type = reactEventType;
          this.nativeEvent = nativeEvent;
          this.target = nativeEventTarget;
          this.currentTarget = null;
          for (var propName in Interface)
            Interface.hasOwnProperty(propName) && (reactName = Interface[propName], this[propName] = reactName ? reactName(nativeEvent) : nativeEvent[propName]);
          this.isDefaultPrevented = (null != nativeEvent.defaultPrevented ? nativeEvent.defaultPrevented : false === nativeEvent.returnValue) ? functionThatReturnsTrue : functionThatReturnsFalse;
          this.isPropagationStopped = functionThatReturnsFalse;
          return this;
        }
        assign(SyntheticBaseEvent.prototype, {
          preventDefault: function() {
            this.defaultPrevented = true;
            var event = this.nativeEvent;
            event && (event.preventDefault ? event.preventDefault() : "unknown" !== typeof event.returnValue && (event.returnValue = false), this.isDefaultPrevented = functionThatReturnsTrue);
          },
          stopPropagation: function() {
            var event = this.nativeEvent;
            event && (event.stopPropagation ? event.stopPropagation() : "unknown" !== typeof event.cancelBubble && (event.cancelBubble = true), this.isPropagationStopped = functionThatReturnsTrue);
          },
          persist: function() {
          },
          isPersistent: functionThatReturnsTrue
        });
        return SyntheticBaseEvent;
      }
      var EventInterface = {
        eventPhase: 0,
        bubbles: 0,
        cancelable: 0,
        timeStamp: function(event) {
          return event.timeStamp || Date.now();
        },
        defaultPrevented: 0,
        isTrusted: 0
      };
      var SyntheticEvent = createSyntheticEvent(EventInterface);
      var UIEventInterface = assign({}, EventInterface, { view: 0, detail: 0 });
      var SyntheticUIEvent = createSyntheticEvent(UIEventInterface);
      var lastMovementX;
      var lastMovementY;
      var lastMouseEvent;
      var MouseEventInterface = assign({}, UIEventInterface, {
        screenX: 0,
        screenY: 0,
        clientX: 0,
        clientY: 0,
        pageX: 0,
        pageY: 0,
        ctrlKey: 0,
        shiftKey: 0,
        altKey: 0,
        metaKey: 0,
        getModifierState: getEventModifierState,
        button: 0,
        buttons: 0,
        relatedTarget: function(event) {
          return void 0 === event.relatedTarget ? event.fromElement === event.srcElement ? event.toElement : event.fromElement : event.relatedTarget;
        },
        movementX: function(event) {
          if ("movementX" in event) return event.movementX;
          event !== lastMouseEvent && (lastMouseEvent && "mousemove" === event.type ? (lastMovementX = event.screenX - lastMouseEvent.screenX, lastMovementY = event.screenY - lastMouseEvent.screenY) : lastMovementY = lastMovementX = 0, lastMouseEvent = event);
          return lastMovementX;
        },
        movementY: function(event) {
          return "movementY" in event ? event.movementY : lastMovementY;
        }
      });
      var SyntheticMouseEvent = createSyntheticEvent(MouseEventInterface);
      var DragEventInterface = assign({}, MouseEventInterface, { dataTransfer: 0 });
      var SyntheticDragEvent = createSyntheticEvent(DragEventInterface);
      var FocusEventInterface = assign({}, UIEventInterface, { relatedTarget: 0 });
      var SyntheticFocusEvent = createSyntheticEvent(FocusEventInterface);
      var AnimationEventInterface = assign({}, EventInterface, {
        animationName: 0,
        elapsedTime: 0,
        pseudoElement: 0
      });
      var SyntheticAnimationEvent = createSyntheticEvent(AnimationEventInterface);
      var ClipboardEventInterface = assign({}, EventInterface, {
        clipboardData: function(event) {
          return "clipboardData" in event ? event.clipboardData : window.clipboardData;
        }
      });
      var SyntheticClipboardEvent = createSyntheticEvent(ClipboardEventInterface);
      var CompositionEventInterface = assign({}, EventInterface, { data: 0 });
      var SyntheticCompositionEvent = createSyntheticEvent(CompositionEventInterface);
      var normalizeKey = {
        Esc: "Escape",
        Spacebar: " ",
        Left: "ArrowLeft",
        Up: "ArrowUp",
        Right: "ArrowRight",
        Down: "ArrowDown",
        Del: "Delete",
        Win: "OS",
        Menu: "ContextMenu",
        Apps: "ContextMenu",
        Scroll: "ScrollLock",
        MozPrintableKey: "Unidentified"
      };
      var translateToKey = {
        8: "Backspace",
        9: "Tab",
        12: "Clear",
        13: "Enter",
        16: "Shift",
        17: "Control",
        18: "Alt",
        19: "Pause",
        20: "CapsLock",
        27: "Escape",
        32: " ",
        33: "PageUp",
        34: "PageDown",
        35: "End",
        36: "Home",
        37: "ArrowLeft",
        38: "ArrowUp",
        39: "ArrowRight",
        40: "ArrowDown",
        45: "Insert",
        46: "Delete",
        112: "F1",
        113: "F2",
        114: "F3",
        115: "F4",
        116: "F5",
        117: "F6",
        118: "F7",
        119: "F8",
        120: "F9",
        121: "F10",
        122: "F11",
        123: "F12",
        144: "NumLock",
        145: "ScrollLock",
        224: "Meta"
      };
      var modifierKeyToProp = {
        Alt: "altKey",
        Control: "ctrlKey",
        Meta: "metaKey",
        Shift: "shiftKey"
      };
      function modifierStateGetter(keyArg) {
        var nativeEvent = this.nativeEvent;
        return nativeEvent.getModifierState ? nativeEvent.getModifierState(keyArg) : (keyArg = modifierKeyToProp[keyArg]) ? !!nativeEvent[keyArg] : false;
      }
      function getEventModifierState() {
        return modifierStateGetter;
      }
      var KeyboardEventInterface = assign({}, UIEventInterface, {
        key: function(nativeEvent) {
          if (nativeEvent.key) {
            var key = normalizeKey[nativeEvent.key] || nativeEvent.key;
            if ("Unidentified" !== key) return key;
          }
          return "keypress" === nativeEvent.type ? (nativeEvent = getEventCharCode(nativeEvent), 13 === nativeEvent ? "Enter" : String.fromCharCode(nativeEvent)) : "keydown" === nativeEvent.type || "keyup" === nativeEvent.type ? translateToKey[nativeEvent.keyCode] || "Unidentified" : "";
        },
        code: 0,
        location: 0,
        ctrlKey: 0,
        shiftKey: 0,
        altKey: 0,
        metaKey: 0,
        repeat: 0,
        locale: 0,
        getModifierState: getEventModifierState,
        charCode: function(event) {
          return "keypress" === event.type ? getEventCharCode(event) : 0;
        },
        keyCode: function(event) {
          return "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
        },
        which: function(event) {
          return "keypress" === event.type ? getEventCharCode(event) : "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
        }
      });
      var SyntheticKeyboardEvent = createSyntheticEvent(KeyboardEventInterface);
      var PointerEventInterface = assign({}, MouseEventInterface, {
        pointerId: 0,
        width: 0,
        height: 0,
        pressure: 0,
        tangentialPressure: 0,
        tiltX: 0,
        tiltY: 0,
        twist: 0,
        pointerType: 0,
        isPrimary: 0
      });
      var SyntheticPointerEvent = createSyntheticEvent(PointerEventInterface);
      var SubmitEventInterface = assign({}, EventInterface, { submitter: 0 });
      var SyntheticSubmitEvent = createSyntheticEvent(SubmitEventInterface);
      var TouchEventInterface = assign({}, UIEventInterface, {
        touches: 0,
        targetTouches: 0,
        changedTouches: 0,
        altKey: 0,
        metaKey: 0,
        ctrlKey: 0,
        shiftKey: 0,
        getModifierState: getEventModifierState
      });
      var SyntheticTouchEvent = createSyntheticEvent(TouchEventInterface);
      var TransitionEventInterface = assign({}, EventInterface, {
        propertyName: 0,
        elapsedTime: 0,
        pseudoElement: 0
      });
      var SyntheticTransitionEvent = createSyntheticEvent(TransitionEventInterface);
      var WheelEventInterface = assign({}, MouseEventInterface, {
        deltaX: function(event) {
          return "deltaX" in event ? event.deltaX : "wheelDeltaX" in event ? -event.wheelDeltaX : 0;
        },
        deltaY: function(event) {
          return "deltaY" in event ? event.deltaY : "wheelDeltaY" in event ? -event.wheelDeltaY : "wheelDelta" in event ? -event.wheelDelta : 0;
        },
        deltaZ: 0,
        deltaMode: 0
      });
      var SyntheticWheelEvent = createSyntheticEvent(WheelEventInterface);
      var ToggleEventInterface = assign({}, EventInterface, {
        newState: 0,
        oldState: 0,
        source: 0
      });
      var SyntheticToggleEvent = createSyntheticEvent(ToggleEventInterface);
      var END_KEYCODES = [9, 13, 27, 32];
      var canUseCompositionEvent = canUseDOM && "CompositionEvent" in window;
      var documentMode = null;
      canUseDOM && "documentMode" in document && (documentMode = document.documentMode);
      var canUseTextInputEvent = canUseDOM && "TextEvent" in window && !documentMode;
      var useFallbackCompositionData = canUseDOM && (!canUseCompositionEvent || documentMode && 8 < documentMode && 11 >= documentMode);
      var SPACEBAR_CHAR = String.fromCharCode(32);
      var hasSpaceKeypress = false;
      function isFallbackCompositionEnd(domEventName, nativeEvent) {
        switch (domEventName) {
          case "keyup":
            return -1 !== END_KEYCODES.indexOf(nativeEvent.keyCode);
          case "keydown":
            return 229 !== nativeEvent.keyCode;
          case "keypress":
          case "mousedown":
          case "focusout":
            return true;
          default:
            return false;
        }
      }
      function getDataFromCustomEvent(nativeEvent) {
        nativeEvent = nativeEvent.detail;
        return "object" === typeof nativeEvent && "data" in nativeEvent ? nativeEvent.data : null;
      }
      var isComposing = false;
      function getNativeBeforeInputChars(domEventName, nativeEvent) {
        switch (domEventName) {
          case "compositionend":
            return getDataFromCustomEvent(nativeEvent);
          case "keypress":
            if (32 !== nativeEvent.which) return null;
            hasSpaceKeypress = true;
            return SPACEBAR_CHAR;
          case "textInput":
            return domEventName = nativeEvent.data, domEventName === SPACEBAR_CHAR && hasSpaceKeypress ? null : domEventName;
          default:
            return null;
        }
      }
      function getFallbackBeforeInputChars(domEventName, nativeEvent) {
        if (isComposing)
          return "compositionend" === domEventName || !canUseCompositionEvent && isFallbackCompositionEnd(domEventName, nativeEvent) ? (domEventName = getData(), fallbackText = startText = root = null, isComposing = false, domEventName) : null;
        switch (domEventName) {
          case "paste":
            return null;
          case "keypress":
            if (!(nativeEvent.ctrlKey || nativeEvent.altKey || nativeEvent.metaKey) || nativeEvent.ctrlKey && nativeEvent.altKey) {
              if (nativeEvent.char && 1 < nativeEvent.char.length)
                return nativeEvent.char;
              if (nativeEvent.which) return String.fromCharCode(nativeEvent.which);
            }
            return null;
          case "compositionend":
            return useFallbackCompositionData && "ko" !== nativeEvent.locale ? null : nativeEvent.data;
          default:
            return null;
        }
      }
      var supportedInputTypes = {
        color: true,
        date: true,
        datetime: true,
        "datetime-local": true,
        email: true,
        month: true,
        number: true,
        password: true,
        range: true,
        search: true,
        tel: true,
        text: true,
        time: true,
        url: true,
        week: true
      };
      function isTextInputElement(elem) {
        var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
        return "input" === nodeName ? !!supportedInputTypes[elem.type] : "textarea" === nodeName ? true : false;
      }
      function createAndAccumulateChangeEvent(dispatchQueue, inst, nativeEvent, target) {
        restoreTarget ? restoreQueue ? restoreQueue.push(target) : restoreQueue = [target] : restoreTarget = target;
        inst = accumulateTwoPhaseListeners(inst, "onChange");
        0 < inst.length && (nativeEvent = new SyntheticEvent(
          "onChange",
          "change",
          null,
          nativeEvent,
          target
        ), dispatchQueue.push({ event: nativeEvent, listeners: inst }));
      }
      var activeElement$1 = null;
      var activeElementInst$1 = null;
      function runEventInBatch(dispatchQueue) {
        processDispatchQueue(dispatchQueue, 0);
      }
      function getInstIfValueChanged(targetInst) {
        var targetNode = getNodeFromInstance(targetInst);
        if (updateValueIfChanged(targetNode)) return targetInst;
      }
      function getTargetInstForChangeEvent(domEventName, targetInst) {
        if ("change" === domEventName) return targetInst;
      }
      var isInputEventSupported = false;
      if (canUseDOM) {
        if (canUseDOM) {
          isSupported$jscomp$inline_474 = "oninput" in document;
          if (!isSupported$jscomp$inline_474) {
            element$jscomp$inline_475 = document.createElement("div");
            element$jscomp$inline_475.setAttribute("oninput", "return;");
            isSupported$jscomp$inline_474 = "function" === typeof element$jscomp$inline_475.oninput;
          }
          JSCompiler_inline_result$jscomp$318 = isSupported$jscomp$inline_474;
        } else JSCompiler_inline_result$jscomp$318 = false;
        isInputEventSupported = JSCompiler_inline_result$jscomp$318 && (!document.documentMode || 9 < document.documentMode);
      }
      var JSCompiler_inline_result$jscomp$318;
      var isSupported$jscomp$inline_474;
      var element$jscomp$inline_475;
      function stopWatchingForValueChange() {
        activeElement$1 && (activeElement$1.detachEvent("onpropertychange", handlePropertyChange), activeElementInst$1 = activeElement$1 = null);
      }
      function handlePropertyChange(nativeEvent) {
        if ("value" === nativeEvent.propertyName && getInstIfValueChanged(activeElementInst$1)) {
          var dispatchQueue = [];
          createAndAccumulateChangeEvent(
            dispatchQueue,
            activeElementInst$1,
            nativeEvent,
            getEventTarget(nativeEvent)
          );
          batchedUpdates$1(runEventInBatch, dispatchQueue);
        }
      }
      function handleEventsForInputEventPolyfill(domEventName, target, targetInst) {
        "focusin" === domEventName ? (stopWatchingForValueChange(), activeElement$1 = target, activeElementInst$1 = targetInst, activeElement$1.attachEvent("onpropertychange", handlePropertyChange)) : "focusout" === domEventName && stopWatchingForValueChange();
      }
      function getTargetInstForInputEventPolyfill(domEventName) {
        if ("selectionchange" === domEventName || "keyup" === domEventName || "keydown" === domEventName)
          return getInstIfValueChanged(activeElementInst$1);
      }
      function getTargetInstForClickEvent(domEventName, targetInst) {
        if ("click" === domEventName) return getInstIfValueChanged(targetInst);
      }
      function getTargetInstForInputOrChangeEvent(domEventName, targetInst) {
        if ("input" === domEventName || "change" === domEventName)
          return getInstIfValueChanged(targetInst);
      }
      function is(x, y) {
        return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
      }
      var objectIs = "function" === typeof Object.is ? Object.is : is;
      function shallowEqual(objA, objB) {
        if (objectIs(objA, objB)) return true;
        if ("object" !== typeof objA || null === objA || "object" !== typeof objB || null === objB)
          return false;
        var keysA = Object.keys(objA), keysB = Object.keys(objB);
        if (keysA.length !== keysB.length) return false;
        for (keysB = 0; keysB < keysA.length; keysB++) {
          var currentKey = keysA[keysB];
          if (!hasOwnProperty.call(objB, currentKey) || !objectIs(objA[currentKey], objB[currentKey]))
            return false;
        }
        return true;
      }
      function getActiveElement(doc) {
        doc = doc || ("undefined" !== typeof document ? document : void 0);
        if ("undefined" === typeof doc) return null;
        try {
          return doc.activeElement || doc.body;
        } catch (e$20) {
          return doc.body;
        }
      }
      function getLeafNode(node) {
        for (; node && node.firstChild; ) node = node.firstChild;
        return node;
      }
      function getNodeForCharacterOffset(root2, offset) {
        var node = getLeafNode(root2);
        root2 = 0;
        for (var nodeEnd; node; ) {
          if (3 === node.nodeType) {
            nodeEnd = root2 + node.textContent.length;
            if (root2 <= offset && nodeEnd >= offset)
              return { node, offset: offset - root2 };
            root2 = nodeEnd;
          }
          a: {
            for (; node; ) {
              if (node.nextSibling) {
                node = node.nextSibling;
                break a;
              }
              node = node.parentNode;
            }
            node = void 0;
          }
          node = getLeafNode(node);
        }
      }
      function containsNode(outerNode, innerNode) {
        return outerNode && innerNode ? outerNode === innerNode ? true : outerNode && 3 === outerNode.nodeType ? false : innerNode && 3 === innerNode.nodeType ? containsNode(outerNode, innerNode.parentNode) : "contains" in outerNode ? outerNode.contains(innerNode) : outerNode.compareDocumentPosition ? !!(outerNode.compareDocumentPosition(innerNode) & 16) : false : false;
      }
      function getActiveElementDeep(containerInfo) {
        containerInfo = null != containerInfo && null != containerInfo.ownerDocument && null != containerInfo.ownerDocument.defaultView ? containerInfo.ownerDocument.defaultView : window;
        for (var element = getActiveElement(containerInfo.document); element instanceof containerInfo.HTMLIFrameElement; ) {
          try {
            var JSCompiler_inline_result = "string" === typeof element.contentWindow.location.href;
          } catch (err) {
            JSCompiler_inline_result = false;
          }
          if (JSCompiler_inline_result) containerInfo = element.contentWindow;
          else break;
          element = getActiveElement(containerInfo.document);
        }
        return element;
      }
      function hasSelectionCapabilities(elem) {
        var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
        return nodeName && ("input" === nodeName && ("text" === elem.type || "search" === elem.type || "tel" === elem.type || "url" === elem.type || "password" === elem.type) || "textarea" === nodeName || "true" === elem.contentEditable);
      }
      var skipSelectionChangeEvent = canUseDOM && "documentMode" in document && 11 >= document.documentMode;
      var activeElement = null;
      var activeElementInst = null;
      var lastSelection = null;
      var mouseDown = false;
      function constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget) {
        var doc = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget.document : 9 === nativeEventTarget.nodeType ? nativeEventTarget : nativeEventTarget.ownerDocument;
        mouseDown || null == activeElement || activeElement !== getActiveElement(doc) || (doc = activeElement, "selectionStart" in doc && hasSelectionCapabilities(doc) ? doc = { start: doc.selectionStart, end: doc.selectionEnd } : (doc = (doc.ownerDocument && doc.ownerDocument.defaultView || window).getSelection(), doc = {
          anchorNode: doc.anchorNode,
          anchorOffset: doc.anchorOffset,
          focusNode: doc.focusNode,
          focusOffset: doc.focusOffset
        }), lastSelection && shallowEqual(lastSelection, doc) || (lastSelection = doc, doc = accumulateTwoPhaseListeners(activeElementInst, "onSelect"), 0 < doc.length && (nativeEvent = new SyntheticEvent(
          "onSelect",
          "select",
          null,
          nativeEvent,
          nativeEventTarget
        ), dispatchQueue.push({ event: nativeEvent, listeners: doc }), nativeEvent.target = activeElement)));
      }
      function makePrefixMap(styleProp, eventName) {
        var prefixes = {};
        prefixes[styleProp.toLowerCase()] = eventName.toLowerCase();
        prefixes["Webkit" + styleProp] = "webkit" + eventName;
        prefixes["Moz" + styleProp] = "moz" + eventName;
        return prefixes;
      }
      var vendorPrefixes = {
        animationend: makePrefixMap("Animation", "AnimationEnd"),
        animationiteration: makePrefixMap("Animation", "AnimationIteration"),
        animationstart: makePrefixMap("Animation", "AnimationStart"),
        transitionrun: makePrefixMap("Transition", "TransitionRun"),
        transitionstart: makePrefixMap("Transition", "TransitionStart"),
        transitioncancel: makePrefixMap("Transition", "TransitionCancel"),
        transitionend: makePrefixMap("Transition", "TransitionEnd")
      };
      var prefixedEventNames = {};
      var style = {};
      canUseDOM && (style = document.createElement("div").style, "AnimationEvent" in window || (delete vendorPrefixes.animationend.animation, delete vendorPrefixes.animationiteration.animation, delete vendorPrefixes.animationstart.animation), "TransitionEvent" in window || delete vendorPrefixes.transitionend.transition);
      function getVendorPrefixedEventName(eventName) {
        if (prefixedEventNames[eventName]) return prefixedEventNames[eventName];
        if (!vendorPrefixes[eventName]) return eventName;
        var prefixMap = vendorPrefixes[eventName], styleProp;
        for (styleProp in prefixMap)
          if (prefixMap.hasOwnProperty(styleProp) && styleProp in style)
            return prefixedEventNames[eventName] = prefixMap[styleProp];
        return eventName;
      }
      var ANIMATION_END = getVendorPrefixedEventName("animationend");
      var ANIMATION_ITERATION = getVendorPrefixedEventName("animationiteration");
      var ANIMATION_START = getVendorPrefixedEventName("animationstart");
      var TRANSITION_RUN = getVendorPrefixedEventName("transitionrun");
      var TRANSITION_START = getVendorPrefixedEventName("transitionstart");
      var TRANSITION_CANCEL = getVendorPrefixedEventName("transitioncancel");
      var TRANSITION_END = getVendorPrefixedEventName("transitionend");
      var topLevelEventsToReactNames = /* @__PURE__ */ new Map();
      var simpleEventPluginEvents = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
        " "
      );
      simpleEventPluginEvents.push("scrollEnd");
      function registerSimpleEvent(domEventName, reactName) {
        topLevelEventsToReactNames.set(domEventName, reactName);
        registerTwoPhaseEvent(reactName, [domEventName]);
      }
      var globalClientIdCounter$1 = 0;
      function getViewTransitionName(props, instance) {
        if (null != props.name && "auto" !== props.name) return props.name;
        if (null !== instance.autoName) return instance.autoName;
        props = pendingEffectsRoot.identifierPrefix;
        var globalClientId = globalClientIdCounter$1++;
        props = "_" + props + "t_" + globalClientId.toString(32) + "_";
        return instance.autoName = props;
      }
      function getClassNameByType(classByType) {
        if (null == classByType || "string" === typeof classByType)
          return classByType;
        var className = null, activeTypes = pendingTransitionTypes;
        if (null !== activeTypes)
          for (var i = 0; i < activeTypes.length; i++) {
            var match = classByType[activeTypes[i]];
            if (null != match) {
              if ("none" === match) return "none";
              className = null == className ? match : className + (" " + match);
            }
          }
        return null == className ? classByType.default : className;
      }
      function getViewTransitionClassName(defaultClass, eventClass) {
        defaultClass = getClassNameByType(defaultClass);
        eventClass = getClassNameByType(eventClass);
        return null == eventClass ? "auto" === defaultClass ? null : defaultClass : "auto" === eventClass ? null : eventClass;
      }
      var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
        if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
          var event = new window.ErrorEvent("error", {
            bubbles: true,
            cancelable: true,
            message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
            error
          });
          if (!window.dispatchEvent(event)) return;
        } else if ("object" === typeof process && "function" === typeof process.emit) {
          process.emit("uncaughtException", error);
          return;
        }
        console.error(error);
      };
      var concurrentQueues = [];
      var concurrentQueuesIndex = 0;
      var concurrentlyUpdatedLanes = 0;
      function finishQueueingConcurrentUpdates() {
        for (var endIndex = concurrentQueuesIndex, i = concurrentlyUpdatedLanes = concurrentQueuesIndex = 0; i < endIndex; ) {
          var fiber = concurrentQueues[i];
          concurrentQueues[i++] = null;
          var queue = concurrentQueues[i];
          concurrentQueues[i++] = null;
          var update = concurrentQueues[i];
          concurrentQueues[i++] = null;
          var lane = concurrentQueues[i];
          concurrentQueues[i++] = null;
          if (null !== queue && null !== update) {
            var pending = queue.pending;
            null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
            queue.pending = update;
          }
          0 !== lane && markUpdateLaneFromFiberToRoot(fiber, update, lane);
        }
      }
      function enqueueUpdate$1(fiber, queue, update, lane) {
        concurrentQueues[concurrentQueuesIndex++] = fiber;
        concurrentQueues[concurrentQueuesIndex++] = queue;
        concurrentQueues[concurrentQueuesIndex++] = update;
        concurrentQueues[concurrentQueuesIndex++] = lane;
        concurrentlyUpdatedLanes |= lane;
        fiber.lanes |= lane;
        fiber = fiber.alternate;
        null !== fiber && (fiber.lanes |= lane);
      }
      function enqueueConcurrentHookUpdate(fiber, queue, update, lane) {
        enqueueUpdate$1(fiber, queue, update, lane);
        return getRootForUpdatedFiber(fiber);
      }
      function enqueueConcurrentRenderForLane(fiber, lane) {
        enqueueUpdate$1(fiber, null, null, lane);
        return getRootForUpdatedFiber(fiber);
      }
      function markUpdateLaneFromFiberToRoot(sourceFiber, update, lane) {
        sourceFiber.lanes |= lane;
        var alternate = sourceFiber.alternate;
        null !== alternate && (alternate.lanes |= lane);
        for (var isHidden = false, parent = sourceFiber.return; null !== parent; )
          parent.childLanes |= lane, alternate = parent.alternate, null !== alternate && (alternate.childLanes |= lane), 22 === parent.tag && (sourceFiber = parent.stateNode, null === sourceFiber || sourceFiber._visibility & 1 || (isHidden = true)), sourceFiber = parent, parent = parent.return;
        return 3 === sourceFiber.tag ? (parent = sourceFiber.stateNode, isHidden && null !== update && (isHidden = 31 - clz32(lane), sourceFiber = parent.hiddenUpdates, alternate = sourceFiber[isHidden], null === alternate ? sourceFiber[isHidden] = [update] : alternate.push(update), update.lane = lane | 536870912), parent) : null;
      }
      function getRootForUpdatedFiber(sourceFiber) {
        if (50 < nestedUpdateCount)
          throw nestedUpdateCount = 0, rootWithNestedUpdates = null, Error(formatProdErrorMessage(185));
        for (var parent = sourceFiber.return; null !== parent; )
          sourceFiber = parent, parent = sourceFiber.return;
        return 3 === sourceFiber.tag ? sourceFiber.stateNode : null;
      }
      var emptyContextObject = {};
      function FiberNode(tag, pendingProps, key, mode) {
        this.tag = tag;
        this.key = key;
        this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null;
        this.index = 0;
        this.refCleanup = this.ref = null;
        this.pendingProps = pendingProps;
        this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null;
        this.mode = mode;
        this.subtreeFlags = this.flags = 0;
        this.deletions = null;
        this.childLanes = this.lanes = 0;
        this.alternate = null;
      }
      function createFiberImplClass(tag, pendingProps, key, mode) {
        return new FiberNode(tag, pendingProps, key, mode);
      }
      function shouldConstruct(Component) {
        Component = Component.prototype;
        return !(!Component || !Component.isReactComponent);
      }
      function createWorkInProgress(current, pendingProps) {
        var workInProgress2 = current.alternate;
        null === workInProgress2 ? (workInProgress2 = createFiberImplClass(
          current.tag,
          pendingProps,
          current.key,
          current.mode
        ), workInProgress2.elementType = current.elementType, workInProgress2.type = current.type, workInProgress2.stateNode = current.stateNode, workInProgress2.alternate = current, current.alternate = workInProgress2) : (workInProgress2.pendingProps = pendingProps, workInProgress2.type = current.type, workInProgress2.flags = 0, workInProgress2.subtreeFlags = 0, workInProgress2.deletions = null);
        workInProgress2.flags = current.flags & 1206910976;
        workInProgress2.childLanes = current.childLanes;
        workInProgress2.lanes = current.lanes;
        workInProgress2.child = current.child;
        workInProgress2.memoizedProps = current.memoizedProps;
        workInProgress2.memoizedState = current.memoizedState;
        workInProgress2.updateQueue = current.updateQueue;
        pendingProps = current.dependencies;
        workInProgress2.dependencies = null === pendingProps ? null : { lanes: pendingProps.lanes, firstContext: pendingProps.firstContext };
        workInProgress2.sibling = current.sibling;
        workInProgress2.index = current.index;
        workInProgress2.ref = current.ref;
        workInProgress2.refCleanup = current.refCleanup;
        return workInProgress2;
      }
      function resetWorkInProgress(workInProgress2, renderLanes2) {
        workInProgress2.flags &= 1206910978;
        var current = workInProgress2.alternate;
        null === current ? (workInProgress2.childLanes = 0, workInProgress2.lanes = renderLanes2, workInProgress2.child = null, workInProgress2.subtreeFlags = 0, workInProgress2.memoizedProps = null, workInProgress2.memoizedState = null, workInProgress2.updateQueue = null, workInProgress2.dependencies = null, workInProgress2.stateNode = null) : (workInProgress2.childLanes = current.childLanes, workInProgress2.lanes = current.lanes, workInProgress2.child = current.child, workInProgress2.subtreeFlags = 0, workInProgress2.deletions = null, workInProgress2.memoizedProps = current.memoizedProps, workInProgress2.memoizedState = current.memoizedState, workInProgress2.updateQueue = current.updateQueue, workInProgress2.type = current.type, renderLanes2 = current.dependencies, workInProgress2.dependencies = null === renderLanes2 ? null : {
          lanes: renderLanes2.lanes,
          firstContext: renderLanes2.firstContext
        });
        return workInProgress2;
      }
      function createFiberFromTypeAndProps(type, key, pendingProps, owner, mode, lanes) {
        var fiberTag = 0;
        owner = type;
        if ("function" === typeof owner) shouldConstruct(owner) && (fiberTag = 1);
        else if ("string" === typeof owner)
          fiberTag = isHostHoistableType(
            type,
            pendingProps,
            contextStackCursor.current
          ) ? 26 : "html" === type || "head" === type || "body" === type ? 27 : 5;
        else
          a: switch (owner) {
            case REACT_ACTIVITY_TYPE:
              return type = createFiberImplClass(31, pendingProps, key, mode), type.elementType = REACT_ACTIVITY_TYPE, type.lanes = lanes, type;
            case REACT_FRAGMENT_TYPE:
              return createFiberFromFragment(pendingProps.children, mode, lanes, key);
            case REACT_STRICT_MODE_TYPE:
              fiberTag = 8;
              mode |= 24;
              break;
            case REACT_PROFILER_TYPE:
              return type = createFiberImplClass(12, pendingProps, key, mode | 2), type.elementType = REACT_PROFILER_TYPE, type.lanes = lanes, type;
            case REACT_SUSPENSE_TYPE:
              return type = createFiberImplClass(13, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_TYPE, type.lanes = lanes, type;
            case REACT_SUSPENSE_LIST_TYPE:
              return type = createFiberImplClass(19, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_LIST_TYPE, type.lanes = lanes, type;
            case REACT_LEGACY_HIDDEN_TYPE:
            case REACT_VIEW_TRANSITION_TYPE:
              return type = mode | 32, type = createFiberImplClass(30, pendingProps, key, type), type.elementType = REACT_VIEW_TRANSITION_TYPE, type.lanes = lanes, type.stateNode = {
                autoName: null,
                paired: null,
                clones: null,
                ref: null
              }, type;
            default:
              if ("object" === typeof owner && null !== owner)
                switch (owner.$$typeof) {
                  case REACT_CONTEXT_TYPE:
                    fiberTag = 10;
                    break a;
                  case REACT_CONSUMER_TYPE:
                    fiberTag = 9;
                    break a;
                  case REACT_FORWARD_REF_TYPE:
                    fiberTag = 11;
                    break a;
                  case REACT_MEMO_TYPE:
                    fiberTag = 14;
                    break a;
                  case REACT_LAZY_TYPE:
                    fiberTag = 16;
                    owner = null;
                    break a;
                }
              fiberTag = 29;
              pendingProps = Error(
                formatProdErrorMessage(130, null === type ? "null" : typeof type, "")
              );
              owner = null;
          }
        key = createFiberImplClass(fiberTag, pendingProps, key, mode);
        key.elementType = type;
        key.type = owner;
        key.lanes = lanes;
        return key;
      }
      function createFiberFromFragment(elements, mode, lanes, key) {
        elements = createFiberImplClass(7, elements, key, mode);
        elements.lanes = lanes;
        return elements;
      }
      function createFiberFromText(content, mode, lanes) {
        content = createFiberImplClass(6, content, null, mode);
        content.lanes = lanes;
        return content;
      }
      function createFiberFromDehydratedFragment(dehydratedNode) {
        var fiber = createFiberImplClass(18, null, null, 0);
        fiber.stateNode = dehydratedNode;
        return fiber;
      }
      function createFiberFromPortal(portal, mode, lanes) {
        mode = createFiberImplClass(
          4,
          null !== portal.children ? portal.children : [],
          portal.key,
          mode
        );
        mode.lanes = lanes;
        mode.stateNode = {
          containerInfo: portal.containerInfo,
          pendingChildren: null,
          implementation: portal.implementation
        };
        return mode;
      }
      var CapturedStacks = /* @__PURE__ */ new WeakMap();
      function createCapturedValueAtFiber(value, source) {
        if ("object" === typeof value && null !== value) {
          var existing = CapturedStacks.get(value);
          if (void 0 !== existing) return existing;
          source = {
            value,
            source,
            stack: getStackByFiberInDevAndProd(source)
          };
          CapturedStacks.set(value, source);
          return source;
        }
        return {
          value,
          source,
          stack: getStackByFiberInDevAndProd(source)
        };
      }
      var forkStack = [];
      var forkStackIndex = 0;
      var treeForkProvider = null;
      var treeForkCount = 0;
      var idStack = [];
      var idStackIndex = 0;
      var treeContextProvider = null;
      var treeContextId = 1;
      var treeContextOverflow = "";
      function pushTreeFork(workInProgress2, totalChildren) {
        forkStack[forkStackIndex++] = treeForkCount;
        forkStack[forkStackIndex++] = treeForkProvider;
        treeForkProvider = workInProgress2;
        treeForkCount = totalChildren;
      }
      function pushTreeId(workInProgress2, totalChildren, index2) {
        idStack[idStackIndex++] = treeContextId;
        idStack[idStackIndex++] = treeContextOverflow;
        idStack[idStackIndex++] = treeContextProvider;
        treeContextProvider = workInProgress2;
        var baseIdWithLeadingBit = treeContextId;
        workInProgress2 = treeContextOverflow;
        var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
        baseIdWithLeadingBit &= ~(1 << baseLength);
        index2 += 1;
        var length = 32 - clz32(totalChildren) + baseLength;
        if (30 < length) {
          var numberOfOverflowBits = baseLength - baseLength % 5;
          length = (baseIdWithLeadingBit & (1 << numberOfOverflowBits) - 1).toString(32);
          baseIdWithLeadingBit >>= numberOfOverflowBits;
          baseLength -= numberOfOverflowBits;
          treeContextId = 1 << 32 - clz32(totalChildren) + baseLength | index2 << baseLength | baseIdWithLeadingBit;
          treeContextOverflow = length + workInProgress2;
        } else
          treeContextId = 1 << length | index2 << baseLength | baseIdWithLeadingBit, treeContextOverflow = workInProgress2;
      }
      function pushMaterializedTreeId(workInProgress2) {
        null !== workInProgress2.return && (pushTreeFork(workInProgress2, 1), pushTreeId(workInProgress2, 1, 0));
      }
      function popTreeContext(workInProgress2) {
        for (; workInProgress2 === treeForkProvider; )
          treeForkProvider = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null, treeForkCount = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null;
        for (; workInProgress2 === treeContextProvider; )
          treeContextProvider = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextOverflow = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextId = idStack[--idStackIndex], idStack[idStackIndex] = null;
      }
      function restoreSuspendedTreeContext(workInProgress2, suspendedContext) {
        idStack[idStackIndex++] = treeContextId;
        idStack[idStackIndex++] = treeContextOverflow;
        idStack[idStackIndex++] = treeContextProvider;
        treeContextId = suspendedContext.id;
        treeContextOverflow = suspendedContext.overflow;
        treeContextProvider = workInProgress2;
      }
      var hydrationParentFiber = null;
      var nextHydratableInstance = null;
      var isHydrating = false;
      var hydrationErrors = null;
      var rootOrSingletonContext = false;
      var HydrationMismatchException = Error(formatProdErrorMessage(519));
      function throwOnHydrationMismatch(fiber) {
        var error = Error(
          formatProdErrorMessage(
            418,
            1 < arguments.length && void 0 !== arguments[1] && arguments[1] ? "text" : "HTML",
            ""
          )
        );
        queueHydrationError(createCapturedValueAtFiber(error, fiber));
        throw HydrationMismatchException;
      }
      function prepareToHydrateHostInstance(fiber) {
        var instance = fiber.stateNode, type = fiber.type, props = fiber.memoizedProps;
        instance[internalInstanceKey] = fiber;
        instance[internalPropsKey] = props;
        switch (type) {
          case "dialog":
            listenToNonDelegatedEvent("cancel", instance);
            listenToNonDelegatedEvent("close", instance);
            break;
          case "iframe":
          case "object":
          case "embed":
            listenToNonDelegatedEvent("load", instance);
            break;
          case "video":
          case "audio":
            for (type = 0; type < mediaEventTypes.length; type++)
              listenToNonDelegatedEvent(mediaEventTypes[type], instance);
            break;
          case "source":
            listenToNonDelegatedEvent("error", instance);
            break;
          case "img":
          case "image":
          case "link":
            listenToNonDelegatedEvent("error", instance);
            listenToNonDelegatedEvent("load", instance);
            break;
          case "details":
            listenToNonDelegatedEvent("toggle", instance);
            break;
          case "input":
            listenToNonDelegatedEvent("invalid", instance);
            initInput(
              instance,
              props.value,
              props.defaultValue,
              props.checked,
              props.defaultChecked,
              props.type,
              props.name,
              true
            );
            break;
          case "select":
            listenToNonDelegatedEvent("invalid", instance);
            break;
          case "textarea":
            listenToNonDelegatedEvent("invalid", instance), initTextarea(instance, props.value, props.defaultValue, props.children);
        }
        type = props.children;
        "string" !== typeof type && "number" !== typeof type && "bigint" !== typeof type || instance.textContent === "" + type || true === props.suppressHydrationWarning || checkForUnmatchedText(instance.textContent, type) ? (null != props.popover && (listenToNonDelegatedEvent("beforetoggle", instance), listenToNonDelegatedEvent("toggle", instance)), null != props.onScroll && listenToNonDelegatedEvent("scroll", instance), null != props.onScrollEnd && listenToNonDelegatedEvent("scrollend", instance), null != props.onClick && (instance.onclick = noop$1), instance = true) : instance = false;
        instance || throwOnHydrationMismatch(fiber, true);
      }
      function popToNextHostParent(fiber) {
        for (hydrationParentFiber = fiber.return; hydrationParentFiber; )
          switch (hydrationParentFiber.tag) {
            case 5:
            case 31:
            case 13:
              rootOrSingletonContext = false;
              return;
            case 27:
            case 3:
              rootOrSingletonContext = true;
              return;
            default:
              hydrationParentFiber = hydrationParentFiber.return;
          }
      }
      function popHydrationState(fiber) {
        if (fiber !== hydrationParentFiber) return false;
        if (!isHydrating) return popToNextHostParent(fiber), isHydrating = true, false;
        var tag = fiber.tag, JSCompiler_temp;
        if (JSCompiler_temp = 3 !== tag && 27 !== tag) {
          if (JSCompiler_temp = 5 === tag)
            JSCompiler_temp = fiber.type, JSCompiler_temp = !("form" !== JSCompiler_temp && "button" !== JSCompiler_temp) || shouldSetTextContent(fiber.type, fiber.memoizedProps);
          JSCompiler_temp = !JSCompiler_temp;
        }
        JSCompiler_temp && nextHydratableInstance && throwOnHydrationMismatch(fiber);
        popToNextHostParent(fiber);
        if (13 === tag) {
          fiber = fiber.memoizedState;
          fiber = null !== fiber ? fiber.dehydrated : null;
          if (!fiber) throw Error(formatProdErrorMessage(317));
          nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
        } else if (31 === tag) {
          fiber = fiber.memoizedState;
          fiber = null !== fiber ? fiber.dehydrated : null;
          if (!fiber) throw Error(formatProdErrorMessage(317));
          nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
        } else
          27 === tag ? (tag = nextHydratableInstance, isSingletonScope(fiber.type) ? (fiber = previousHydratableOnEnteringScopedSingleton, previousHydratableOnEnteringScopedSingleton = null, nextHydratableInstance = fiber) : nextHydratableInstance = tag) : nextHydratableInstance = hydrationParentFiber ? getNextHydratable(fiber.stateNode.nextSibling) : null;
        return true;
      }
      function resetHydrationState() {
        nextHydratableInstance = hydrationParentFiber = null;
        isHydrating = false;
      }
      function upgradeHydrationErrorsToRecoverable() {
        var queuedErrors = hydrationErrors;
        null !== queuedErrors && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = queuedErrors : workInProgressRootRecoverableErrors.push.apply(
          workInProgressRootRecoverableErrors,
          queuedErrors
        ), hydrationErrors = null);
        return queuedErrors;
      }
      function queueHydrationError(error) {
        null === hydrationErrors ? hydrationErrors = [error] : hydrationErrors.push(error);
      }
      var valueCursor = createCursor(null);
      var currentlyRenderingFiber$1 = null;
      var lastContextDependency = null;
      function pushProvider(providerFiber, context, nextValue) {
        push(valueCursor, context._currentValue);
        context._currentValue = nextValue;
      }
      function popProvider(context) {
        context._currentValue = valueCursor.current;
        pop(valueCursor);
      }
      function scheduleContextWorkOnParentPath(parent, renderLanes2, propagationRoot) {
        for (; null !== parent; ) {
          var alternate = parent.alternate;
          (parent.childLanes & renderLanes2) !== renderLanes2 ? (parent.childLanes |= renderLanes2, null !== alternate && (alternate.childLanes |= renderLanes2)) : null !== alternate && (alternate.childLanes & renderLanes2) !== renderLanes2 && (alternate.childLanes |= renderLanes2);
          if (parent === propagationRoot) break;
          parent = parent.return;
        }
      }
      function propagateContextChanges(workInProgress2, contexts, renderLanes2, forcePropagateEntireTree) {
        var fiber = workInProgress2.child;
        null !== fiber && (fiber.return = workInProgress2);
        for (; null !== fiber; ) {
          var list = fiber.dependencies;
          if (null !== list) {
            var nextFiber = fiber.child;
            list = list.firstContext;
            a: for (; null !== list; ) {
              var dependency = list;
              list = fiber;
              for (var i = 0; i < contexts.length; i++)
                if (dependency.context === contexts[i]) {
                  list.lanes |= renderLanes2;
                  dependency = list.alternate;
                  null !== dependency && (dependency.lanes |= renderLanes2);
                  scheduleContextWorkOnParentPath(
                    list.return,
                    renderLanes2,
                    workInProgress2
                  );
                  forcePropagateEntireTree || (nextFiber = null);
                  break a;
                }
              list = dependency.next;
            }
          } else if (18 === fiber.tag) {
            nextFiber = fiber.return;
            if (null === nextFiber) throw Error(formatProdErrorMessage(341));
            nextFiber.lanes |= renderLanes2;
            list = nextFiber.alternate;
            null !== list && (list.lanes |= renderLanes2);
            scheduleContextWorkOnParentPath(nextFiber, renderLanes2, workInProgress2);
            nextFiber = null;
          } else
            13 === fiber.tag && null !== fiber.memoizedState && null === fiber.memoizedState.dehydrated ? (fiber.lanes |= renderLanes2, nextFiber = fiber.alternate, null !== nextFiber && (nextFiber.lanes |= renderLanes2), scheduleContextWorkOnParentPath(
              fiber.return,
              renderLanes2,
              workInProgress2
            ), nextFiber = fiber.child, nextFiber = null !== nextFiber ? nextFiber.sibling : null) : nextFiber = fiber.child;
          if (null !== nextFiber) nextFiber.return = fiber;
          else
            for (nextFiber = fiber; null !== nextFiber; ) {
              if (nextFiber === workInProgress2) {
                nextFiber = null;
                break;
              }
              fiber = nextFiber.sibling;
              if (null !== fiber) {
                fiber.return = nextFiber.return;
                nextFiber = fiber;
                break;
              }
              nextFiber = nextFiber.return;
            }
          fiber = nextFiber;
        }
      }
      function propagateParentContextChanges(current, workInProgress2, renderLanes2, forcePropagateEntireTree) {
        current = null;
        for (var parent = workInProgress2, isInsidePropagationBailout = false; null !== parent; ) {
          if (!isInsidePropagationBailout) {
            if (0 !== (parent.flags & 524288)) isInsidePropagationBailout = true;
            else if (0 !== (parent.flags & 262144)) break;
          }
          if (10 === parent.tag) {
            var currentParent = parent.alternate;
            if (null === currentParent) throw Error(formatProdErrorMessage(387));
            currentParent = currentParent.memoizedProps;
            if (null !== currentParent) {
              var context = parent.type;
              objectIs(parent.pendingProps.value, currentParent.value) || (null !== current ? current.push(context) : current = [context]);
            }
          } else if (parent === hostTransitionProviderCursor.current) {
            currentParent = parent.alternate;
            if (null === currentParent) throw Error(formatProdErrorMessage(387));
            currentParent.memoizedState.memoizedState !== parent.memoizedState.memoizedState && (null !== current ? current.push(HostTransitionContext) : current = [HostTransitionContext]);
          }
          parent = parent.return;
        }
        null !== current && propagateContextChanges(
          workInProgress2,
          current,
          renderLanes2,
          forcePropagateEntireTree
        );
        workInProgress2.flags |= 262144;
        return null !== current;
      }
      function checkIfContextChanged(currentDependencies) {
        for (currentDependencies = currentDependencies.firstContext; null !== currentDependencies; ) {
          if (!objectIs(
            currentDependencies.context._currentValue,
            currentDependencies.memoizedValue
          ))
            return true;
          currentDependencies = currentDependencies.next;
        }
        return false;
      }
      function prepareToReadContext(workInProgress2) {
        currentlyRenderingFiber$1 = workInProgress2;
        lastContextDependency = null;
        workInProgress2 = workInProgress2.dependencies;
        null !== workInProgress2 && (workInProgress2.firstContext = null);
      }
      function readContext(context) {
        return readContextForConsumer(currentlyRenderingFiber$1, context);
      }
      function readContextDuringReconciliation(consumer, context) {
        null === currentlyRenderingFiber$1 && prepareToReadContext(consumer);
        return readContextForConsumer(consumer, context);
      }
      function readContextForConsumer(consumer, context) {
        var value = context._currentValue;
        context = { context, memoizedValue: value, next: null };
        if (null === lastContextDependency) {
          if (null === consumer) throw Error(formatProdErrorMessage(308));
          lastContextDependency = context;
          consumer.dependencies = { lanes: 0, firstContext: context };
          consumer.flags |= 524288;
        } else lastContextDependency = lastContextDependency.next = context;
        return value;
      }
      var AbortControllerLocal = "undefined" !== typeof AbortController ? AbortController : function() {
        var listeners = [], signal = this.signal = {
          aborted: false,
          addEventListener: function(type, listener) {
            listeners.push(listener);
          }
        };
        this.abort = function() {
          signal.aborted = true;
          listeners.forEach(function(listener) {
            return listener();
          });
        };
      };
      var scheduleCallback$2 = Scheduler.unstable_scheduleCallback;
      var NormalPriority = Scheduler.unstable_NormalPriority;
      var CacheContext = {
        $$typeof: REACT_CONTEXT_TYPE,
        Consumer: null,
        Provider: null,
        _currentValue: null,
        _currentValue2: null,
        _threadCount: 0
      };
      function createCache() {
        return {
          controller: new AbortControllerLocal(),
          data: /* @__PURE__ */ new Map(),
          refCount: 0
        };
      }
      function releaseCache(cache) {
        cache.refCount--;
        0 === cache.refCount && scheduleCallback$2(NormalPriority, function() {
          cache.controller.abort();
        });
      }
      function queueTransitionTypes(root2, transitionTypes) {
        if (0 !== (root2.pendingLanes & 4194048)) {
          var queued = root2.transitionTypes;
          null === queued && (queued = root2.transitionTypes = []);
          for (root2 = 0; root2 < transitionTypes.length; root2++) {
            var transitionType = transitionTypes[root2];
            -1 === queued.indexOf(transitionType) && queued.push(transitionType);
          }
        }
      }
      var entangledTransitionTypes = null;
      function claimQueuedTransitionTypes(root2) {
        var claimed = root2.transitionTypes;
        root2.transitionTypes = null;
        return claimed;
      }
      var currentEntangledListeners = null;
      var currentEntangledPendingCount = 0;
      var currentEntangledLane = 0;
      var currentEntangledActionThenable = null;
      function entangleAsyncAction(transition, thenable) {
        if (null === currentEntangledListeners) {
          var entangledListeners = currentEntangledListeners = [];
          currentEntangledPendingCount = 0;
          currentEntangledLane = requestTransitionLane();
          currentEntangledActionThenable = {
            status: "pending",
            value: void 0,
            then: function(resolve) {
              entangledListeners.push(resolve);
            }
          };
        }
        currentEntangledPendingCount++;
        thenable.then(pingEngtangledActionScope, pingEngtangledActionScope);
        return thenable;
      }
      function pingEngtangledActionScope() {
        if (0 === --currentEntangledPendingCount && (entangledTransitionTypes = null, null !== currentEntangledListeners)) {
          null !== currentEntangledActionThenable && (currentEntangledActionThenable.status = "fulfilled");
          var listeners = currentEntangledListeners;
          currentEntangledListeners = null;
          currentEntangledLane = 0;
          currentEntangledActionThenable = null;
          for (var i = 0; i < listeners.length; i++) (0, listeners[i])();
        }
      }
      function chainThenableValue(thenable, result) {
        var listeners = [], thenableWithOverride = {
          status: "pending",
          value: null,
          reason: null,
          then: function(resolve) {
            listeners.push(resolve);
          }
        };
        thenable.then(
          function() {
            thenableWithOverride.status = "fulfilled";
            thenableWithOverride.value = result;
            for (var i = 0; i < listeners.length; i++) (0, listeners[i])(result);
          },
          function(error) {
            thenableWithOverride.status = "rejected";
            thenableWithOverride.reason = error;
            for (error = 0; error < listeners.length; error++)
              (0, listeners[error])(void 0);
          }
        );
        return thenableWithOverride;
      }
      var prevOnStartTransitionFinish = ReactSharedInternals.S;
      ReactSharedInternals.S = function(transition, returnValue) {
        globalMostRecentTransitionTime = now();
        "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && entangleAsyncAction(transition, returnValue);
        if (null !== entangledTransitionTypes)
          for (var root$28 = firstScheduledRoot; null !== root$28; )
            queueTransitionTypes(root$28, entangledTransitionTypes), root$28 = root$28.next;
        root$28 = transition.types;
        if (null !== root$28) {
          for (var root$29 = firstScheduledRoot; null !== root$29; )
            queueTransitionTypes(root$29, root$28), root$29 = root$29.next;
          if (0 !== currentEntangledLane) {
            root$29 = entangledTransitionTypes;
            null === root$29 && (root$29 = entangledTransitionTypes = []);
            for (var i = 0; i < root$28.length; i++) {
              var transitionType = root$28[i];
              -1 === root$29.indexOf(transitionType) && root$29.push(transitionType);
            }
          }
        }
        null !== prevOnStartTransitionFinish && prevOnStartTransitionFinish(transition, returnValue);
      };
      var resumedCache = createCursor(null);
      function peekCacheFromPool() {
        var cacheResumedFromPreviousRender = resumedCache.current;
        return null !== cacheResumedFromPreviousRender ? cacheResumedFromPreviousRender : workInProgressRoot.pooledCache;
      }
      function pushTransition(offscreenWorkInProgress, prevCachePool) {
        null === prevCachePool ? push(resumedCache, resumedCache.current) : push(resumedCache, prevCachePool.pool);
      }
      function getSuspendedCache() {
        var cacheFromPool = peekCacheFromPool();
        return null === cacheFromPool ? null : { parent: CacheContext._currentValue, pool: cacheFromPool };
      }
      var SuspenseException = Error(formatProdErrorMessage(460));
      var SuspenseyCommitException = Error(formatProdErrorMessage(474));
      var SuspenseActionException = Error(formatProdErrorMessage(542));
      var noopSuspenseyCommitThenable = { then: function() {
      } };
      function isThenableResolved(thenable) {
        thenable = thenable.status;
        return "fulfilled" === thenable || "rejected" === thenable;
      }
      function trackUsedThenable(thenableState2, thenable, index2) {
        index2 = thenableState2[index2];
        void 0 === index2 ? thenableState2.push(thenable) : index2 !== thenable && (thenable.then(noop$1, noop$1), thenable = index2);
        switch (thenable.status) {
          case "fulfilled":
            return thenable.value;
          case "rejected":
            thenableState2 = thenable.reason;
            checkIfUseWrappedInAsyncCatch(thenableState2);
            if (void 0 === thenableState2 && !("reason" in thenable))
              throw Error(formatProdErrorMessage(600));
            throw thenableState2;
          default:
            if ("string" === typeof thenable.status) thenable.then(noop$1, noop$1);
            else {
              thenableState2 = workInProgressRoot;
              if (null !== thenableState2 && 100 < thenableState2.shellSuspendCounter)
                throw Error(formatProdErrorMessage(482));
              thenableState2 = thenable;
              thenableState2.status = "pending";
              thenableState2.then(
                function(fulfilledValue) {
                  if ("pending" === thenable.status) {
                    var fulfilledThenable = thenable;
                    fulfilledThenable.status = "fulfilled";
                    fulfilledThenable.value = fulfilledValue;
                  }
                },
                function(error) {
                  if ("pending" === thenable.status) {
                    var rejectedThenable = thenable;
                    rejectedThenable.status = "rejected";
                    rejectedThenable.reason = error;
                  }
                }
              );
            }
            switch (thenable.status) {
              case "fulfilled":
                return thenable.value;
              case "rejected":
                throw thenableState2 = thenable.reason, checkIfUseWrappedInAsyncCatch(thenableState2), thenableState2;
            }
            suspendedThenable = thenable;
            throw SuspenseException;
        }
      }
      function resolveLazy(lazyType) {
        try {
          var init = lazyType._init;
          return init(lazyType._payload);
        } catch (x) {
          if (null !== x && "object" === typeof x && "function" === typeof x.then)
            throw suspendedThenable = x, SuspenseException;
          throw x;
        }
      }
      var suspendedThenable = null;
      function getSuspendedThenable() {
        if (null === suspendedThenable) throw Error(formatProdErrorMessage(459));
        var thenable = suspendedThenable;
        suspendedThenable = null;
        return thenable;
      }
      function checkIfUseWrappedInAsyncCatch(rejectedReason) {
        if (rejectedReason === SuspenseException || rejectedReason === SuspenseActionException)
          throw Error(formatProdErrorMessage(483));
      }
      var thenableState$1 = null;
      var thenableIndexCounter$1 = 0;
      function unwrapThenable(thenable) {
        var index2 = thenableIndexCounter$1;
        thenableIndexCounter$1 += 1;
        null === thenableState$1 && (thenableState$1 = []);
        return trackUsedThenable(thenableState$1, thenable, index2);
      }
      function coerceRef(workInProgress2, element) {
        element = element.props.ref;
        workInProgress2.ref = void 0 !== element ? element : null;
      }
      function throwOnInvalidObjectTypeImpl(returnFiber, newChild) {
        if (newChild.$$typeof === REACT_LEGACY_ELEMENT_TYPE)
          throw Error(formatProdErrorMessage(525));
        returnFiber = Object.prototype.toString.call(newChild);
        throw Error(
          formatProdErrorMessage(
            31,
            "[object Object]" === returnFiber ? "object with keys {" + Object.keys(newChild).join(", ") + "}" : returnFiber
          )
        );
      }
      function createChildReconciler(shouldTrackSideEffects) {
        function deleteChild(returnFiber, childToDelete) {
          if (shouldTrackSideEffects) {
            var deletions = returnFiber.deletions;
            null === deletions ? (returnFiber.deletions = [childToDelete], returnFiber.flags |= 16) : deletions.push(childToDelete);
          }
        }
        function deleteRemainingChildren(returnFiber, currentFirstChild) {
          if (!shouldTrackSideEffects) return null;
          for (; null !== currentFirstChild; )
            deleteChild(returnFiber, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
          return null;
        }
        function mapRemainingChildren(currentFirstChild) {
          for (var existingChildren = /* @__PURE__ */ new Map(); null !== currentFirstChild; )
            null === currentFirstChild.key ? existingChildren.set(currentFirstChild.index, currentFirstChild) : existingChildren.set(currentFirstChild.key, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
          return existingChildren;
        }
        function useFiber(fiber, pendingProps) {
          fiber = createWorkInProgress(fiber, pendingProps);
          fiber.index = 0;
          fiber.sibling = null;
          return fiber;
        }
        function placeChild(newFiber, lastPlacedIndex, newIndex) {
          newFiber.index = newIndex;
          if (!shouldTrackSideEffects)
            return newFiber.flags |= 1048576, lastPlacedIndex;
          newIndex = newFiber.alternate;
          if (null !== newIndex)
            return newIndex = newIndex.index, newIndex < lastPlacedIndex ? (newFiber.flags |= 2, lastPlacedIndex) : newIndex;
          newFiber.flags |= 134217730;
          return lastPlacedIndex;
        }
        function placeSingleChild(newFiber) {
          shouldTrackSideEffects && null === newFiber.alternate && (newFiber.flags |= 134217730);
          return newFiber;
        }
        function updateTextNode(returnFiber, current, textContent, lanes) {
          if (null === current || 6 !== current.tag)
            return current = createFiberFromText(textContent, returnFiber.mode, lanes), current.return = returnFiber, current;
          current = useFiber(current, textContent);
          current.return = returnFiber;
          return current;
        }
        function updateElement(returnFiber, current, element, lanes) {
          var elementType = element.type;
          if (elementType === REACT_FRAGMENT_TYPE)
            return returnFiber = updateFragment(
              returnFiber,
              current,
              element.props.children,
              lanes,
              element.key
            ), coerceRef(returnFiber, element), returnFiber;
          if (null !== current && (current.elementType === elementType || "object" === typeof elementType && null !== elementType && elementType.$$typeof === REACT_LAZY_TYPE && resolveLazy(elementType) === current.type))
            return current = useFiber(current, element.props), coerceRef(current, element), current.return = returnFiber, current;
          current = createFiberFromTypeAndProps(
            element.type,
            element.key,
            element.props,
            null,
            returnFiber.mode,
            lanes
          );
          coerceRef(current, element);
          current.return = returnFiber;
          return current;
        }
        function updatePortal(returnFiber, current, portal, lanes) {
          if (null === current || 4 !== current.tag || current.stateNode.containerInfo !== portal.containerInfo || current.stateNode.implementation !== portal.implementation)
            return current = createFiberFromPortal(portal, returnFiber.mode, lanes), current.return = returnFiber, current;
          current = useFiber(current, portal.children || []);
          current.return = returnFiber;
          return current;
        }
        function updateFragment(returnFiber, current, fragment, lanes, key) {
          if (null === current || 7 !== current.tag)
            return current = createFiberFromFragment(
              fragment,
              returnFiber.mode,
              lanes,
              key
            ), current.return = returnFiber, current;
          current = useFiber(current, fragment);
          current.return = returnFiber;
          return current;
        }
        function createChild(returnFiber, newChild, lanes) {
          if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild)
            return newChild = createFiberFromText(
              "" + newChild,
              returnFiber.mode,
              lanes
            ), newChild.return = returnFiber, newChild;
          if ("object" === typeof newChild && null !== newChild) {
            switch (newChild.$$typeof) {
              case REACT_ELEMENT_TYPE:
                return lanes = createFiberFromTypeAndProps(
                  newChild.type,
                  newChild.key,
                  newChild.props,
                  null,
                  returnFiber.mode,
                  lanes
                ), coerceRef(lanes, newChild), lanes.return = returnFiber, lanes;
              case REACT_PORTAL_TYPE:
                return newChild = createFiberFromPortal(
                  newChild,
                  returnFiber.mode,
                  lanes
                ), newChild.return = returnFiber, newChild;
              case REACT_LAZY_TYPE:
                return newChild = resolveLazy(newChild), createChild(returnFiber, newChild, lanes);
            }
            if (isArrayImpl(newChild) || getIteratorFn(newChild))
              return newChild = createFiberFromFragment(
                newChild,
                returnFiber.mode,
                lanes,
                null
              ), newChild.return = returnFiber, newChild;
            if ("function" === typeof newChild.then)
              return createChild(returnFiber, unwrapThenable(newChild), lanes);
            if (newChild.$$typeof === REACT_CONTEXT_TYPE)
              return createChild(
                returnFiber,
                readContextDuringReconciliation(returnFiber, newChild),
                lanes
              );
            throwOnInvalidObjectTypeImpl(returnFiber, newChild);
          }
          return null;
        }
        function updateSlot(returnFiber, oldFiber, newChild, lanes) {
          var key = null !== oldFiber ? oldFiber.key : null;
          if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild)
            return null !== key ? null : updateTextNode(returnFiber, oldFiber, "" + newChild, lanes);
          if ("object" === typeof newChild && null !== newChild) {
            switch (newChild.$$typeof) {
              case REACT_ELEMENT_TYPE:
                return newChild.key === key ? updateElement(returnFiber, oldFiber, newChild, lanes) : null;
              case REACT_PORTAL_TYPE:
                return newChild.key === key ? updatePortal(returnFiber, oldFiber, newChild, lanes) : null;
              case REACT_LAZY_TYPE:
                return newChild = resolveLazy(newChild), updateSlot(returnFiber, oldFiber, newChild, lanes);
            }
            if (isArrayImpl(newChild) || getIteratorFn(newChild))
              return null !== key ? null : updateFragment(returnFiber, oldFiber, newChild, lanes, null);
            if ("function" === typeof newChild.then)
              return updateSlot(
                returnFiber,
                oldFiber,
                unwrapThenable(newChild),
                lanes
              );
            if (newChild.$$typeof === REACT_CONTEXT_TYPE)
              return updateSlot(
                returnFiber,
                oldFiber,
                readContextDuringReconciliation(returnFiber, newChild),
                lanes
              );
            throwOnInvalidObjectTypeImpl(returnFiber, newChild);
          }
          return null;
        }
        function updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes) {
          if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild)
            return existingChildren = existingChildren.get(newIdx) || null, updateTextNode(returnFiber, existingChildren, "" + newChild, lanes);
          if ("object" === typeof newChild && null !== newChild) {
            switch (newChild.$$typeof) {
              case REACT_ELEMENT_TYPE:
                return existingChildren = existingChildren.get(
                  null === newChild.key ? newIdx : newChild.key
                ) || null, updateElement(returnFiber, existingChildren, newChild, lanes);
              case REACT_PORTAL_TYPE:
                return existingChildren = existingChildren.get(
                  null === newChild.key ? newIdx : newChild.key
                ) || null, updatePortal(returnFiber, existingChildren, newChild, lanes);
              case REACT_LAZY_TYPE:
                return newChild = resolveLazy(newChild), updateFromMap(
                  existingChildren,
                  returnFiber,
                  newIdx,
                  newChild,
                  lanes
                );
            }
            if (isArrayImpl(newChild) || getIteratorFn(newChild))
              return existingChildren = existingChildren.get(newIdx) || null, updateFragment(returnFiber, existingChildren, newChild, lanes, null);
            if ("function" === typeof newChild.then)
              return updateFromMap(
                existingChildren,
                returnFiber,
                newIdx,
                unwrapThenable(newChild),
                lanes
              );
            if (newChild.$$typeof === REACT_CONTEXT_TYPE)
              return updateFromMap(
                existingChildren,
                returnFiber,
                newIdx,
                readContextDuringReconciliation(returnFiber, newChild),
                lanes
              );
            throwOnInvalidObjectTypeImpl(returnFiber, newChild);
          }
          return null;
        }
        function reconcileChildrenArray(returnFiber, currentFirstChild, newChildren, lanes) {
          for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null; null !== oldFiber && newIdx < newChildren.length; newIdx++) {
            oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
            var newFiber = updateSlot(
              returnFiber,
              oldFiber,
              newChildren[newIdx],
              lanes
            );
            if (null === newFiber) {
              null === oldFiber && (oldFiber = nextOldFiber);
              break;
            }
            shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
            currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
            null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
            previousNewFiber = newFiber;
            oldFiber = nextOldFiber;
          }
          if (newIdx === newChildren.length)
            return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
          if (null === oldFiber) {
            for (; newIdx < newChildren.length; newIdx++)
              oldFiber = createChild(returnFiber, newChildren[newIdx], lanes), null !== oldFiber && (currentFirstChild = placeChild(
                oldFiber,
                currentFirstChild,
                newIdx
              ), null === previousNewFiber ? resultingFirstChild = oldFiber : previousNewFiber.sibling = oldFiber, previousNewFiber = oldFiber);
            isHydrating && pushTreeFork(returnFiber, newIdx);
            return resultingFirstChild;
          }
          for (oldFiber = mapRemainingChildren(oldFiber); newIdx < newChildren.length; newIdx++)
            nextOldFiber = updateFromMap(
              oldFiber,
              returnFiber,
              newIdx,
              newChildren[newIdx],
              lanes
            ), null !== nextOldFiber && (shouldTrackSideEffects && (newFiber = nextOldFiber.alternate, null !== newFiber && oldFiber.delete(null === newFiber.key ? newIdx : newFiber.key)), currentFirstChild = placeChild(
              nextOldFiber,
              currentFirstChild,
              newIdx
            ), null === previousNewFiber ? resultingFirstChild = nextOldFiber : previousNewFiber.sibling = nextOldFiber, previousNewFiber = nextOldFiber);
          shouldTrackSideEffects && oldFiber.forEach(function(child) {
            return deleteChild(returnFiber, child);
          });
          isHydrating && pushTreeFork(returnFiber, newIdx);
          return resultingFirstChild;
        }
        function reconcileChildrenIterator(returnFiber, currentFirstChild, newChildren, lanes) {
          if (null == newChildren) throw Error(formatProdErrorMessage(151));
          for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null, step = newChildren.next(); null !== oldFiber && !step.done; newIdx++, step = newChildren.next()) {
            oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
            var newFiber = updateSlot(returnFiber, oldFiber, step.value, lanes);
            if (null === newFiber) {
              null === oldFiber && (oldFiber = nextOldFiber);
              break;
            }
            shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
            currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
            null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
            previousNewFiber = newFiber;
            oldFiber = nextOldFiber;
          }
          if (step.done)
            return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
          if (null === oldFiber) {
            for (; !step.done; newIdx++, step = newChildren.next())
              step = createChild(returnFiber, step.value, lanes), null !== step && (currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
            isHydrating && pushTreeFork(returnFiber, newIdx);
            return resultingFirstChild;
          }
          for (oldFiber = mapRemainingChildren(oldFiber); !step.done; newIdx++, step = newChildren.next())
            step = updateFromMap(oldFiber, returnFiber, newIdx, step.value, lanes), null !== step && (shouldTrackSideEffects && (nextOldFiber = step.alternate, null !== nextOldFiber && oldFiber.delete(
              null === nextOldFiber.key ? newIdx : nextOldFiber.key
            )), currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
          shouldTrackSideEffects && oldFiber.forEach(function(child) {
            return deleteChild(returnFiber, child);
          });
          isHydrating && pushTreeFork(returnFiber, newIdx);
          return resultingFirstChild;
        }
        function reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes) {
          "object" === typeof newChild && null !== newChild && newChild.type === REACT_FRAGMENT_TYPE && null === newChild.key && void 0 === newChild.props.ref && (newChild = newChild.props.children);
          if ("object" === typeof newChild && null !== newChild) {
            switch (newChild.$$typeof) {
              case REACT_ELEMENT_TYPE:
                a: {
                  for (var key = newChild.key; null !== currentFirstChild; ) {
                    if (currentFirstChild.key === key) {
                      key = newChild.type;
                      if (key === REACT_FRAGMENT_TYPE) {
                        if (7 === currentFirstChild.tag) {
                          deleteRemainingChildren(
                            returnFiber,
                            currentFirstChild.sibling
                          );
                          lanes = useFiber(
                            currentFirstChild,
                            newChild.props.children
                          );
                          coerceRef(lanes, newChild);
                          lanes.return = returnFiber;
                          returnFiber = lanes;
                          break a;
                        }
                      } else if (currentFirstChild.elementType === key || "object" === typeof key && null !== key && key.$$typeof === REACT_LAZY_TYPE && resolveLazy(key) === currentFirstChild.type) {
                        deleteRemainingChildren(
                          returnFiber,
                          currentFirstChild.sibling
                        );
                        lanes = useFiber(currentFirstChild, newChild.props);
                        coerceRef(lanes, newChild);
                        lanes.return = returnFiber;
                        returnFiber = lanes;
                        break a;
                      }
                      deleteRemainingChildren(returnFiber, currentFirstChild);
                      break;
                    } else deleteChild(returnFiber, currentFirstChild);
                    currentFirstChild = currentFirstChild.sibling;
                  }
                  newChild.type === REACT_FRAGMENT_TYPE ? (lanes = createFiberFromFragment(
                    newChild.props.children,
                    returnFiber.mode,
                    lanes,
                    newChild.key
                  ), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes) : (lanes = createFiberFromTypeAndProps(
                    newChild.type,
                    newChild.key,
                    newChild.props,
                    null,
                    returnFiber.mode,
                    lanes
                  ), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes);
                }
                return placeSingleChild(returnFiber);
              case REACT_PORTAL_TYPE:
                a: {
                  for (key = newChild.key; null !== currentFirstChild; ) {
                    if (currentFirstChild.key === key)
                      if (4 === currentFirstChild.tag && currentFirstChild.stateNode.containerInfo === newChild.containerInfo && currentFirstChild.stateNode.implementation === newChild.implementation) {
                        deleteRemainingChildren(
                          returnFiber,
                          currentFirstChild.sibling
                        );
                        lanes = useFiber(currentFirstChild, newChild.children || []);
                        lanes.return = returnFiber;
                        returnFiber = lanes;
                        break a;
                      } else {
                        deleteRemainingChildren(returnFiber, currentFirstChild);
                        break;
                      }
                    else deleteChild(returnFiber, currentFirstChild);
                    currentFirstChild = currentFirstChild.sibling;
                  }
                  lanes = createFiberFromPortal(newChild, returnFiber.mode, lanes);
                  lanes.return = returnFiber;
                  returnFiber = lanes;
                }
                return placeSingleChild(returnFiber);
              case REACT_LAZY_TYPE:
                return newChild = resolveLazy(newChild), reconcileChildFibersImpl(
                  returnFiber,
                  currentFirstChild,
                  newChild,
                  lanes
                );
            }
            if (isArrayImpl(newChild))
              return reconcileChildrenArray(
                returnFiber,
                currentFirstChild,
                newChild,
                lanes
              );
            if (getIteratorFn(newChild)) {
              key = getIteratorFn(newChild);
              if ("function" !== typeof key) throw Error(formatProdErrorMessage(150));
              newChild = key.call(newChild);
              return reconcileChildrenIterator(
                returnFiber,
                currentFirstChild,
                newChild,
                lanes
              );
            }
            if ("function" === typeof newChild.then)
              return reconcileChildFibersImpl(
                returnFiber,
                currentFirstChild,
                unwrapThenable(newChild),
                lanes
              );
            if (newChild.$$typeof === REACT_CONTEXT_TYPE)
              return reconcileChildFibersImpl(
                returnFiber,
                currentFirstChild,
                readContextDuringReconciliation(returnFiber, newChild),
                lanes
              );
            throwOnInvalidObjectTypeImpl(returnFiber, newChild);
          }
          return "string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild ? (newChild = "" + newChild, null !== currentFirstChild && 6 === currentFirstChild.tag ? (deleteRemainingChildren(returnFiber, currentFirstChild.sibling), lanes = useFiber(currentFirstChild, newChild), lanes.return = returnFiber, returnFiber = lanes) : (deleteRemainingChildren(returnFiber, currentFirstChild), lanes = createFiberFromText(newChild, returnFiber.mode, lanes), lanes.return = returnFiber, returnFiber = lanes), placeSingleChild(returnFiber)) : deleteRemainingChildren(returnFiber, currentFirstChild);
        }
        return function(returnFiber, currentFirstChild, newChild, lanes) {
          try {
            thenableIndexCounter$1 = 0;
            var firstChildFiber = reconcileChildFibersImpl(
              returnFiber,
              currentFirstChild,
              newChild,
              lanes
            );
            thenableState$1 = null;
            return firstChildFiber;
          } catch (x) {
            if (x === SuspenseException || x === SuspenseActionException) throw x;
            var fiber = createFiberImplClass(29, x, null, returnFiber.mode);
            fiber.lanes = lanes;
            fiber.return = returnFiber;
            return fiber;
          } finally {
          }
        };
      }
      var reconcileChildFibers = createChildReconciler(true);
      var mountChildFibers = createChildReconciler(false);
      var hasForceUpdate = false;
      function initializeUpdateQueue(fiber) {
        fiber.updateQueue = {
          baseState: fiber.memoizedState,
          firstBaseUpdate: null,
          lastBaseUpdate: null,
          shared: { pending: null, lanes: 0, hiddenCallbacks: null },
          callbacks: null
        };
      }
      function cloneUpdateQueue(current, workInProgress2) {
        current = current.updateQueue;
        workInProgress2.updateQueue === current && (workInProgress2.updateQueue = {
          baseState: current.baseState,
          firstBaseUpdate: current.firstBaseUpdate,
          lastBaseUpdate: current.lastBaseUpdate,
          shared: current.shared,
          callbacks: null
        });
      }
      function createUpdate(lane) {
        return { lane, tag: 0, payload: null, callback: null, next: null };
      }
      function enqueueUpdate(fiber, update, lane) {
        var updateQueue = fiber.updateQueue;
        if (null === updateQueue) return null;
        updateQueue = updateQueue.shared;
        if (0 !== (executionContext & 2)) {
          var pending = updateQueue.pending;
          null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
          updateQueue.pending = update;
          update = getRootForUpdatedFiber(fiber);
          markUpdateLaneFromFiberToRoot(fiber, null, lane);
          return update;
        }
        enqueueUpdate$1(fiber, updateQueue, update, lane);
        return getRootForUpdatedFiber(fiber);
      }
      function entangleTransitions(root2, fiber, lane) {
        fiber = fiber.updateQueue;
        if (null !== fiber && (fiber = fiber.shared, 0 !== (lane & 4194048))) {
          var queueLanes = fiber.lanes;
          queueLanes &= root2.pendingLanes;
          lane |= queueLanes;
          fiber.lanes = lane;
          markRootEntangled(root2, lane);
        }
      }
      function enqueueCapturedUpdate(workInProgress2, capturedUpdate) {
        var queue = workInProgress2.updateQueue, current = workInProgress2.alternate;
        if (null !== current && (current = current.updateQueue, queue === current)) {
          var newFirst = null, newLast = null;
          queue = queue.firstBaseUpdate;
          if (null !== queue) {
            do {
              var clone = {
                lane: queue.lane,
                tag: queue.tag,
                payload: queue.payload,
                callback: null,
                next: null
              };
              null === newLast ? newFirst = newLast = clone : newLast = newLast.next = clone;
              queue = queue.next;
            } while (null !== queue);
            null === newLast ? newFirst = newLast = capturedUpdate : newLast = newLast.next = capturedUpdate;
          } else newFirst = newLast = capturedUpdate;
          queue = {
            baseState: current.baseState,
            firstBaseUpdate: newFirst,
            lastBaseUpdate: newLast,
            shared: current.shared,
            callbacks: current.callbacks
          };
          workInProgress2.updateQueue = queue;
          return;
        }
        workInProgress2 = queue.lastBaseUpdate;
        null === workInProgress2 ? queue.firstBaseUpdate = capturedUpdate : workInProgress2.next = capturedUpdate;
        queue.lastBaseUpdate = capturedUpdate;
      }
      var didReadFromEntangledAsyncAction = false;
      function suspendIfUpdateReadFromEntangledAsyncAction() {
        if (didReadFromEntangledAsyncAction) {
          var entangledActionThenable = currentEntangledActionThenable;
          if (null !== entangledActionThenable) throw entangledActionThenable;
        }
      }
      function processUpdateQueue(workInProgress$jscomp$0, props, instance$jscomp$0, renderLanes2) {
        didReadFromEntangledAsyncAction = false;
        var queue = workInProgress$jscomp$0.updateQueue;
        hasForceUpdate = false;
        var firstBaseUpdate = queue.firstBaseUpdate, lastBaseUpdate = queue.lastBaseUpdate, pendingQueue = queue.shared.pending;
        if (null !== pendingQueue) {
          queue.shared.pending = null;
          var lastPendingUpdate = pendingQueue, firstPendingUpdate = lastPendingUpdate.next;
          lastPendingUpdate.next = null;
          null === lastBaseUpdate ? firstBaseUpdate = firstPendingUpdate : lastBaseUpdate.next = firstPendingUpdate;
          lastBaseUpdate = lastPendingUpdate;
          var current = workInProgress$jscomp$0.alternate;
          null !== current && (current = current.updateQueue, pendingQueue = current.lastBaseUpdate, pendingQueue !== lastBaseUpdate && (null === pendingQueue ? current.firstBaseUpdate = firstPendingUpdate : pendingQueue.next = firstPendingUpdate, current.lastBaseUpdate = lastPendingUpdate));
        }
        if (null !== firstBaseUpdate) {
          var newState = queue.baseState;
          lastBaseUpdate = 0;
          current = firstPendingUpdate = lastPendingUpdate = null;
          pendingQueue = firstBaseUpdate;
          do {
            var updateLane = pendingQueue.lane & -536870913, isHiddenUpdate = updateLane !== pendingQueue.lane;
            if (isHiddenUpdate ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes2 & updateLane) === updateLane) {
              0 !== updateLane && updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction = true);
              null !== current && (current = current.next = {
                lane: 0,
                tag: pendingQueue.tag,
                payload: pendingQueue.payload,
                callback: null,
                next: null
              });
              a: {
                var workInProgress2 = workInProgress$jscomp$0, update = pendingQueue;
                updateLane = props;
                var instance = instance$jscomp$0;
                switch (update.tag) {
                  case 1:
                    workInProgress2 = update.payload;
                    if ("function" === typeof workInProgress2) {
                      newState = workInProgress2.call(instance, newState, updateLane);
                      break a;
                    }
                    newState = workInProgress2;
                    break a;
                  case 3:
                    workInProgress2.flags = workInProgress2.flags & -65537 | 128;
                  case 0:
                    workInProgress2 = update.payload;
                    updateLane = "function" === typeof workInProgress2 ? workInProgress2.call(instance, newState, updateLane) : workInProgress2;
                    if (null === updateLane || void 0 === updateLane) break a;
                    newState = assign({}, newState, updateLane);
                    break a;
                  case 2:
                    hasForceUpdate = true;
                }
              }
              updateLane = pendingQueue.callback;
              null !== updateLane && (workInProgress$jscomp$0.flags |= 64, isHiddenUpdate && (workInProgress$jscomp$0.flags |= 8192), isHiddenUpdate = queue.callbacks, null === isHiddenUpdate ? queue.callbacks = [updateLane] : isHiddenUpdate.push(updateLane));
            } else
              isHiddenUpdate = {
                lane: updateLane,
                tag: pendingQueue.tag,
                payload: pendingQueue.payload,
                callback: pendingQueue.callback,
                next: null
              }, null === current ? (firstPendingUpdate = current = isHiddenUpdate, lastPendingUpdate = newState) : current = current.next = isHiddenUpdate, lastBaseUpdate |= updateLane;
            pendingQueue = pendingQueue.next;
            if (null === pendingQueue)
              if (pendingQueue = queue.shared.pending, null === pendingQueue)
                break;
              else
                isHiddenUpdate = pendingQueue, pendingQueue = isHiddenUpdate.next, isHiddenUpdate.next = null, queue.lastBaseUpdate = isHiddenUpdate, queue.shared.pending = null;
          } while (1);
          null === current && (lastPendingUpdate = newState);
          queue.baseState = lastPendingUpdate;
          queue.firstBaseUpdate = firstPendingUpdate;
          queue.lastBaseUpdate = current;
          null === firstBaseUpdate && (queue.shared.lanes = 0);
          workInProgressRootSkippedLanes |= lastBaseUpdate;
          workInProgress$jscomp$0.lanes = lastBaseUpdate;
          workInProgress$jscomp$0.memoizedState = newState;
        }
      }
      function callCallback(callback, context) {
        if ("function" !== typeof callback)
          throw Error(formatProdErrorMessage(191, callback));
        callback.call(context);
      }
      function commitCallbacks(updateQueue, context) {
        var callbacks = updateQueue.callbacks;
        if (null !== callbacks)
          for (updateQueue.callbacks = null, updateQueue = 0; updateQueue < callbacks.length; updateQueue++)
            callCallback(callbacks[updateQueue], context);
      }
      var currentTreeHiddenStackCursor = createCursor(null);
      var prevEntangledRenderLanesCursor = createCursor(0);
      function pushHiddenContext(fiber, context) {
        fiber = entangledRenderLanes;
        push(prevEntangledRenderLanesCursor, fiber);
        push(currentTreeHiddenStackCursor, context);
        entangledRenderLanes = fiber | context.baseLanes;
      }
      function reuseHiddenContextOnStack() {
        push(prevEntangledRenderLanesCursor, entangledRenderLanes);
        push(currentTreeHiddenStackCursor, currentTreeHiddenStackCursor.current);
      }
      function popHiddenContext() {
        entangledRenderLanes = prevEntangledRenderLanesCursor.current;
        pop(currentTreeHiddenStackCursor);
        pop(prevEntangledRenderLanesCursor);
      }
      var suspenseHandlerStackCursor = createCursor(null);
      var shellBoundary = null;
      function pushPrimaryTreeSuspenseHandler(handler) {
        var current = handler.alternate;
        push(suspenseStackCursor, suspenseStackCursor.current & 1);
        push(suspenseHandlerStackCursor, handler);
        null === shellBoundary && (null === current || null !== currentTreeHiddenStackCursor.current ? shellBoundary = handler : null !== current.memoizedState && (shellBoundary = handler));
      }
      function pushDehydratedActivitySuspenseHandler(fiber) {
        push(suspenseStackCursor, suspenseStackCursor.current);
        push(suspenseHandlerStackCursor, fiber);
        null === shellBoundary && (shellBoundary = fiber);
      }
      function pushOffscreenSuspenseHandler(fiber) {
        22 === fiber.tag ? (push(suspenseStackCursor, suspenseStackCursor.current), push(suspenseHandlerStackCursor, fiber), null === shellBoundary && (shellBoundary = fiber)) : reuseSuspenseHandlerOnStack();
      }
      function reuseSuspenseHandlerOnStack() {
        push(suspenseStackCursor, suspenseStackCursor.current);
        push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
      }
      function popSuspenseHandler(fiber) {
        pop(suspenseHandlerStackCursor);
        shellBoundary === fiber && (shellBoundary = null);
        pop(suspenseStackCursor);
      }
      var suspenseStackCursor = createCursor(0);
      function pushSuspenseListContext(fiber, newContext) {
        push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
        push(suspenseStackCursor, newContext);
      }
      function popSuspenseListContext(fiber) {
        pop(suspenseStackCursor);
        pop(suspenseHandlerStackCursor);
        shellBoundary === fiber && (shellBoundary = null);
      }
      function findFirstSuspended(row) {
        for (var node = row; null !== node; ) {
          if (13 === node.tag) {
            var state = node.memoizedState;
            if (null !== state && (state = state.dehydrated, null === state || isSuspenseInstancePending(state) || isSuspenseInstanceFallback(state)))
              return node;
          } else if (19 === node.tag && "independent" !== node.memoizedProps.revealOrder) {
            if (0 !== (node.flags & 128)) return node;
          } else if (null !== node.child) {
            node.child.return = node;
            node = node.child;
            continue;
          }
          if (node === row) break;
          for (; null === node.sibling; ) {
            if (null === node.return || node.return === row) return null;
            node = node.return;
          }
          node.sibling.return = node.return;
          node = node.sibling;
        }
        return null;
      }
      var renderLanes = 0;
      var currentlyRenderingFiber = null;
      var currentHook = null;
      var workInProgressHook = null;
      var didScheduleRenderPhaseUpdate = false;
      var didScheduleRenderPhaseUpdateDuringThisPass = false;
      var shouldDoubleInvokeUserFnsInHooksDEV = false;
      var localIdCounter = 0;
      var thenableIndexCounter = 0;
      var thenableState = null;
      var globalClientIdCounter = 0;
      function throwInvalidHookError() {
        throw Error(formatProdErrorMessage(321));
      }
      function areHookInputsEqual(nextDeps, prevDeps) {
        if (null === prevDeps) return false;
        for (var i = 0; i < prevDeps.length && i < nextDeps.length; i++)
          if (!objectIs(nextDeps[i], prevDeps[i])) return false;
        return true;
      }
      function renderWithHooks(current, workInProgress2, Component, props, secondArg, nextRenderLanes) {
        renderLanes = nextRenderLanes;
        currentlyRenderingFiber = workInProgress2;
        workInProgress2.memoizedState = null;
        workInProgress2.updateQueue = null;
        workInProgress2.lanes = 0;
        ReactSharedInternals.H = null === current || null === current.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate;
        shouldDoubleInvokeUserFnsInHooksDEV = false;
        nextRenderLanes = Component(props, secondArg);
        shouldDoubleInvokeUserFnsInHooksDEV = false;
        didScheduleRenderPhaseUpdateDuringThisPass && (nextRenderLanes = renderWithHooksAgain(
          workInProgress2,
          Component,
          props,
          secondArg
        ));
        finishRenderingHooks(current);
        return nextRenderLanes;
      }
      function finishRenderingHooks(current) {
        ReactSharedInternals.H = ContextOnlyDispatcher;
        var didRenderTooFewHooks = null !== currentHook && null !== currentHook.next;
        renderLanes = 0;
        workInProgressHook = currentHook = currentlyRenderingFiber = null;
        didScheduleRenderPhaseUpdate = false;
        thenableIndexCounter = 0;
        thenableState = null;
        if (didRenderTooFewHooks) throw Error(formatProdErrorMessage(300));
        null === current || didReceiveUpdate || (current = current.dependencies, null !== current && checkIfContextChanged(current) && (didReceiveUpdate = true));
      }
      function renderWithHooksAgain(workInProgress2, Component, props, secondArg) {
        currentlyRenderingFiber = workInProgress2;
        var numberOfReRenders = 0;
        do {
          didScheduleRenderPhaseUpdateDuringThisPass && (thenableState = null);
          thenableIndexCounter = 0;
          didScheduleRenderPhaseUpdateDuringThisPass = false;
          if (25 <= numberOfReRenders) throw Error(formatProdErrorMessage(301));
          numberOfReRenders += 1;
          workInProgressHook = currentHook = null;
          if (null != workInProgress2.updateQueue) {
            var children = workInProgress2.updateQueue;
            children.lastEffect = null;
            children.events = null;
            children.stores = null;
            null != children.memoCache && (children.memoCache.index = 0);
          }
          ReactSharedInternals.H = HooksDispatcherOnRerender;
          children = Component(props, secondArg);
        } while (didScheduleRenderPhaseUpdateDuringThisPass);
        return children;
      }
      function TransitionAwareHostComponent() {
        var dispatcher = ReactSharedInternals.H, maybeThenable = dispatcher.useState()[0];
        maybeThenable = "function" === typeof maybeThenable.then ? useThenable(maybeThenable) : maybeThenable;
        dispatcher = dispatcher.useState()[0];
        (null !== currentHook ? currentHook.memoizedState : null) !== dispatcher && (currentlyRenderingFiber.flags |= 1024);
        return maybeThenable;
      }
      function checkDidRenderIdHook() {
        var didRenderIdHook = 0 !== localIdCounter;
        localIdCounter = 0;
        return didRenderIdHook;
      }
      function bailoutHooks(current, workInProgress2, lanes) {
        workInProgress2.updateQueue = current.updateQueue;
        workInProgress2.flags &= -2053;
        current.lanes &= ~lanes;
      }
      function resetHooksOnUnwind(workInProgress2) {
        if (didScheduleRenderPhaseUpdate) {
          for (workInProgress2 = workInProgress2.memoizedState; null !== workInProgress2; ) {
            var queue = workInProgress2.queue;
            null !== queue && (queue.pending = null);
            workInProgress2 = workInProgress2.next;
          }
          didScheduleRenderPhaseUpdate = false;
        }
        renderLanes = 0;
        workInProgressHook = currentHook = currentlyRenderingFiber = null;
        didScheduleRenderPhaseUpdateDuringThisPass = false;
        thenableIndexCounter = localIdCounter = 0;
        thenableState = null;
      }
      function mountWorkInProgressHook() {
        var hook = {
          memoizedState: null,
          baseState: null,
          baseQueue: null,
          queue: null,
          next: null
        };
        null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = hook : workInProgressHook = workInProgressHook.next = hook;
        return workInProgressHook;
      }
      function updateWorkInProgressHook() {
        if (null === currentHook) {
          var nextCurrentHook = currentlyRenderingFiber.alternate;
          nextCurrentHook = null !== nextCurrentHook ? nextCurrentHook.memoizedState : null;
        } else nextCurrentHook = currentHook.next;
        var nextWorkInProgressHook = null === workInProgressHook ? currentlyRenderingFiber.memoizedState : workInProgressHook.next;
        if (null !== nextWorkInProgressHook)
          workInProgressHook = nextWorkInProgressHook, currentHook = nextCurrentHook;
        else {
          if (null === nextCurrentHook) {
            if (null === currentlyRenderingFiber.alternate)
              throw Error(formatProdErrorMessage(467));
            throw Error(formatProdErrorMessage(310));
          }
          currentHook = nextCurrentHook;
          nextCurrentHook = {
            memoizedState: currentHook.memoizedState,
            baseState: currentHook.baseState,
            baseQueue: currentHook.baseQueue,
            queue: currentHook.queue,
            next: null
          };
          null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = nextCurrentHook : workInProgressHook = workInProgressHook.next = nextCurrentHook;
        }
        return workInProgressHook;
      }
      function createFunctionComponentUpdateQueue() {
        return { lastEffect: null, events: null, stores: null, memoCache: null };
      }
      function useThenable(thenable) {
        var index2 = thenableIndexCounter;
        thenableIndexCounter += 1;
        null === thenableState && (thenableState = []);
        thenable = trackUsedThenable(thenableState, thenable, index2);
        index2 = currentlyRenderingFiber;
        null === (null === workInProgressHook ? index2.memoizedState : workInProgressHook.next) && (index2 = index2.alternate, ReactSharedInternals.H = null === index2 || null === index2.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate);
        return thenable;
      }
      function use(usable) {
        if (null !== usable && "object" === typeof usable) {
          if ("function" === typeof usable.then) return useThenable(usable);
          if (usable.$$typeof === REACT_RECOVERABLE_TYPE) return;
          if (usable.$$typeof === REACT_CONTEXT_TYPE) return readContext(usable);
        }
        throw Error(formatProdErrorMessage(438, String(usable)));
      }
      function useMemoCache(size) {
        var memoCache = null, updateQueue = currentlyRenderingFiber.updateQueue;
        null !== updateQueue && (memoCache = updateQueue.memoCache);
        if (null == memoCache) {
          var current = currentlyRenderingFiber.alternate;
          null !== current && (current = current.updateQueue, null !== current && (current = current.memoCache, null != current && (memoCache = {
            data: current.data.map(function(array) {
              return array.slice();
            }),
            index: 0
          })));
        }
        null == memoCache && (memoCache = { data: [], index: 0 });
        null === updateQueue && (updateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = updateQueue);
        updateQueue.memoCache = memoCache;
        updateQueue = memoCache.data[memoCache.index];
        if (void 0 === updateQueue)
          for (updateQueue = memoCache.data[memoCache.index] = Array(size), current = 0; current < size; current++)
            updateQueue[current] = REACT_MEMO_CACHE_SENTINEL;
        memoCache.index++;
        return updateQueue;
      }
      function basicStateReducer(state, action) {
        return "function" === typeof action ? action(state) : action;
      }
      function updateReducer(reducer) {
        var hook = updateWorkInProgressHook();
        return updateReducerImpl(hook, currentHook, reducer);
      }
      function updateReducerImpl(hook, current, reducer) {
        var queue = hook.queue;
        if (null === queue) throw Error(formatProdErrorMessage(311));
        queue.lastRenderedReducer = reducer;
        var baseQueue = hook.baseQueue, pendingQueue = queue.pending;
        if (null !== pendingQueue) {
          if (null !== baseQueue) {
            var baseFirst = baseQueue.next;
            baseQueue.next = pendingQueue.next;
            pendingQueue.next = baseFirst;
          }
          current.baseQueue = baseQueue = pendingQueue;
          queue.pending = null;
        }
        pendingQueue = hook.baseState;
        if (null === baseQueue) hook.memoizedState = pendingQueue;
        else {
          current = baseQueue.next;
          var newBaseQueueFirst = baseFirst = null, newBaseQueueLast = null, update = current, didReadFromEntangledAsyncAction$64 = false;
          do {
            var updateLane = update.lane & -536870913;
            if (updateLane !== update.lane ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
              var revertLane = update.revertLane;
              if (0 === revertLane)
                null !== newBaseQueueLast && (newBaseQueueLast = newBaseQueueLast.next = {
                  lane: 0,
                  revertLane: 0,
                  gesture: null,
                  action: update.action,
                  hasEagerState: update.hasEagerState,
                  eagerState: update.eagerState,
                  next: null
                }), updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = true);
              else if ((renderLanes & revertLane) === revertLane) {
                update = update.next;
                revertLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = true);
                continue;
              } else
                updateLane = {
                  lane: 0,
                  revertLane: update.revertLane,
                  gesture: null,
                  action: update.action,
                  hasEagerState: update.hasEagerState,
                  eagerState: update.eagerState,
                  next: null
                }, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = updateLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = updateLane, currentlyRenderingFiber.lanes |= revertLane, workInProgressRootSkippedLanes |= revertLane;
              updateLane = update.action;
              shouldDoubleInvokeUserFnsInHooksDEV && reducer(pendingQueue, updateLane);
              pendingQueue = update.hasEagerState ? update.eagerState : reducer(pendingQueue, updateLane);
            } else
              revertLane = {
                lane: updateLane,
                revertLane: update.revertLane,
                gesture: update.gesture,
                action: update.action,
                hasEagerState: update.hasEagerState,
                eagerState: update.eagerState,
                next: null
              }, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = revertLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = revertLane, currentlyRenderingFiber.lanes |= updateLane, workInProgressRootSkippedLanes |= updateLane;
            update = update.next;
          } while (null !== update && update !== current);
          null === newBaseQueueLast ? baseFirst = pendingQueue : newBaseQueueLast.next = newBaseQueueFirst;
          if (!objectIs(pendingQueue, hook.memoizedState) && (didReceiveUpdate = true, didReadFromEntangledAsyncAction$64 && (reducer = currentEntangledActionThenable, null !== reducer)))
            throw reducer;
          hook.memoizedState = pendingQueue;
          hook.baseState = baseFirst;
          hook.baseQueue = newBaseQueueLast;
          queue.lastRenderedState = pendingQueue;
        }
        null === baseQueue && (queue.lanes = 0);
        return [hook.memoizedState, queue.dispatch];
      }
      function rerenderReducer(reducer) {
        var hook = updateWorkInProgressHook(), queue = hook.queue;
        if (null === queue) throw Error(formatProdErrorMessage(311));
        queue.lastRenderedReducer = reducer;
        var dispatch = queue.dispatch, lastRenderPhaseUpdate = queue.pending, newState = hook.memoizedState;
        if (null !== lastRenderPhaseUpdate) {
          queue.pending = null;
          var update = lastRenderPhaseUpdate = lastRenderPhaseUpdate.next;
          do
            newState = reducer(newState, update.action), update = update.next;
          while (update !== lastRenderPhaseUpdate);
          objectIs(newState, hook.memoizedState) || (didReceiveUpdate = true);
          hook.memoizedState = newState;
          null === hook.baseQueue && (hook.baseState = newState);
          queue.lastRenderedState = newState;
        }
        return [newState, dispatch];
      }
      function updateSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) {
        var fiber = currentlyRenderingFiber, hook = updateWorkInProgressHook(), isHydrating$jscomp$0 = isHydrating;
        if (isHydrating$jscomp$0) {
          if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
          getServerSnapshot = getServerSnapshot();
        } else getServerSnapshot = getSnapshot();
        var snapshotChanged = !objectIs(
          (currentHook || hook).memoizedState,
          getServerSnapshot
        );
        snapshotChanged && (hook.memoizedState = getServerSnapshot, didReceiveUpdate = true);
        hook = hook.queue;
        updateEffect(subscribeToStore.bind(null, fiber, hook, subscribe), [
          subscribe
        ]);
        subscribe = hook.getSnapshot !== getSnapshot || snapshotChanged || null !== workInProgressHook && 0 !== (workInProgressHook.memoizedState.tag & 1);
        pushSimpleEffect(
          subscribe ? 9 : 8,
          { destroy: void 0 },
          updateStoreInstance.bind(null, fiber, hook, getServerSnapshot, getSnapshot),
          null
        );
        if (subscribe) {
          fiber.flags |= 2048;
          if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
          isHydrating$jscomp$0 || 0 !== (renderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
        }
        return getServerSnapshot;
      }
      function pushStoreConsistencyCheck(fiber, getSnapshot, renderedSnapshot) {
        fiber.flags |= 16384;
        fiber = { getSnapshot, value: renderedSnapshot };
        getSnapshot = currentlyRenderingFiber.updateQueue;
        null === getSnapshot ? (getSnapshot = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = getSnapshot, getSnapshot.stores = [fiber]) : (renderedSnapshot = getSnapshot.stores, null === renderedSnapshot ? getSnapshot.stores = [fiber] : renderedSnapshot.push(fiber));
      }
      function updateStoreInstance(fiber, inst, nextSnapshot, getSnapshot) {
        inst.value = nextSnapshot;
        inst.getSnapshot = getSnapshot;
        checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
      }
      function subscribeToStore(fiber, inst, subscribe) {
        return subscribe(function() {
          checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
        });
      }
      function checkIfSnapshotChanged(inst) {
        var latestGetSnapshot = inst.getSnapshot;
        inst = inst.value;
        try {
          var nextValue = latestGetSnapshot();
          return !objectIs(inst, nextValue);
        } catch (error) {
          return true;
        }
      }
      function forceStoreRerender(fiber) {
        var root2 = enqueueConcurrentRenderForLane(fiber, 2);
        null !== root2 && scheduleUpdateOnFiber(root2, fiber, 2);
      }
      function mountStateImpl(initialState) {
        var hook = mountWorkInProgressHook();
        if ("function" === typeof initialState) {
          var initialStateInitializer = initialState;
          initialState = initialStateInitializer();
          if (shouldDoubleInvokeUserFnsInHooksDEV) {
            setIsStrictModeForDevtools(true);
            try {
              initialStateInitializer();
            } finally {
              setIsStrictModeForDevtools(false);
            }
          }
        }
        hook.memoizedState = hook.baseState = initialState;
        hook.queue = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: basicStateReducer,
          lastRenderedState: initialState
        };
        return hook;
      }
      function updateOptimisticImpl(hook, current, passthrough, reducer) {
        hook.baseState = passthrough;
        return updateReducerImpl(
          hook,
          currentHook,
          "function" === typeof reducer ? reducer : basicStateReducer
        );
      }
      function dispatchActionState(fiber, actionQueue, setPendingState, setState, payload) {
        if (isRenderPhaseUpdate(fiber)) throw Error(formatProdErrorMessage(485));
        fiber = actionQueue.action;
        if (null !== fiber) {
          var actionNode = {
            payload,
            action: fiber,
            next: null,
            isTransition: true,
            status: "pending",
            value: null,
            reason: null,
            listeners: [],
            then: function(listener) {
              actionNode.listeners.push(listener);
            }
          };
          null !== ReactSharedInternals.T ? setPendingState(true) : actionNode.isTransition = false;
          setState(actionNode);
          setPendingState = actionQueue.pending;
          null === setPendingState ? (actionNode.next = actionQueue.pending = actionNode, runActionStateAction(actionQueue, actionNode)) : (actionNode.next = setPendingState.next, actionQueue.pending = setPendingState.next = actionNode);
        }
      }
      function runActionStateAction(actionQueue, node) {
        var action = node.action, payload = node.payload, prevState = actionQueue.state;
        if (node.isTransition) {
          var prevTransition = ReactSharedInternals.T, currentTransition = {};
          currentTransition.types = null !== prevTransition ? prevTransition.types : null;
          ReactSharedInternals.T = currentTransition;
          try {
            var returnValue = action(prevState, payload), onStartTransitionFinish = ReactSharedInternals.S;
            null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
            handleActionReturnValue(actionQueue, node, returnValue);
          } catch (error) {
            onActionError(actionQueue, node, error);
          } finally {
            null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
          }
        } else
          try {
            prevTransition = action(prevState, payload), handleActionReturnValue(actionQueue, node, prevTransition);
          } catch (error$70) {
            onActionError(actionQueue, node, error$70);
          }
      }
      function handleActionReturnValue(actionQueue, node, returnValue) {
        null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then ? returnValue.then(
          function(nextState) {
            onActionSuccess(actionQueue, node, nextState);
          },
          function(error) {
            return onActionError(actionQueue, node, error);
          }
        ) : onActionSuccess(actionQueue, node, returnValue);
      }
      function onActionSuccess(actionQueue, actionNode, nextState) {
        actionNode.status = "fulfilled";
        actionNode.value = nextState;
        notifyActionListeners(actionNode);
        actionQueue.state = nextState;
        actionNode = actionQueue.pending;
        null !== actionNode && (nextState = actionNode.next, nextState === actionNode ? actionQueue.pending = null : (nextState = nextState.next, actionNode.next = nextState, runActionStateAction(actionQueue, nextState)));
      }
      function onActionError(actionQueue, actionNode, error) {
        var last = actionQueue.pending;
        actionQueue.pending = null;
        if (null !== last) {
          last = last.next;
          do
            actionNode.status = "rejected", actionNode.reason = error, notifyActionListeners(actionNode), actionNode = actionNode.next;
          while (actionNode !== last);
        }
        actionQueue.action = null;
      }
      function notifyActionListeners(actionNode) {
        actionNode = actionNode.listeners;
        for (var i = 0; i < actionNode.length; i++) (0, actionNode[i])();
      }
      function actionStateReducer(oldState, newState) {
        return newState;
      }
      function mountActionState(action, initialStateProp) {
        if (isHydrating) {
          var ssrFormState = workInProgressRoot.formState;
          if (null !== ssrFormState) {
            a: {
              var JSCompiler_inline_result = currentlyRenderingFiber;
              if (isHydrating) {
                if (nextHydratableInstance) {
                  b: {
                    var JSCompiler_inline_result$jscomp$0 = nextHydratableInstance;
                    for (var inRootOrSingleton = rootOrSingletonContext; 8 !== JSCompiler_inline_result$jscomp$0.nodeType; ) {
                      if (!inRootOrSingleton) {
                        JSCompiler_inline_result$jscomp$0 = null;
                        break b;
                      }
                      JSCompiler_inline_result$jscomp$0 = getNextHydratable(
                        JSCompiler_inline_result$jscomp$0.nextSibling
                      );
                      if (null === JSCompiler_inline_result$jscomp$0) {
                        JSCompiler_inline_result$jscomp$0 = null;
                        break b;
                      }
                    }
                    inRootOrSingleton = JSCompiler_inline_result$jscomp$0.data;
                    JSCompiler_inline_result$jscomp$0 = "F!" === inRootOrSingleton || "F" === inRootOrSingleton ? JSCompiler_inline_result$jscomp$0 : null;
                  }
                  if (JSCompiler_inline_result$jscomp$0) {
                    nextHydratableInstance = getNextHydratable(
                      JSCompiler_inline_result$jscomp$0.nextSibling
                    );
                    JSCompiler_inline_result = "F!" === JSCompiler_inline_result$jscomp$0.data;
                    break a;
                  }
                }
                throwOnHydrationMismatch(JSCompiler_inline_result);
              }
              JSCompiler_inline_result = false;
            }
            JSCompiler_inline_result && (initialStateProp = ssrFormState[0]);
          }
        }
        ssrFormState = mountWorkInProgressHook();
        ssrFormState.memoizedState = ssrFormState.baseState = initialStateProp;
        JSCompiler_inline_result = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: actionStateReducer,
          lastRenderedState: initialStateProp
        };
        ssrFormState.queue = JSCompiler_inline_result;
        ssrFormState = dispatchSetState.bind(
          null,
          currentlyRenderingFiber,
          JSCompiler_inline_result
        );
        JSCompiler_inline_result.dispatch = ssrFormState;
        JSCompiler_inline_result = mountStateImpl(false);
        inRootOrSingleton = dispatchOptimisticSetState.bind(
          null,
          currentlyRenderingFiber,
          false,
          JSCompiler_inline_result.queue
        );
        JSCompiler_inline_result = mountWorkInProgressHook();
        JSCompiler_inline_result$jscomp$0 = {
          state: initialStateProp,
          dispatch: null,
          action,
          pending: null
        };
        JSCompiler_inline_result.queue = JSCompiler_inline_result$jscomp$0;
        ssrFormState = dispatchActionState.bind(
          null,
          currentlyRenderingFiber,
          JSCompiler_inline_result$jscomp$0,
          inRootOrSingleton,
          ssrFormState
        );
        JSCompiler_inline_result$jscomp$0.dispatch = ssrFormState;
        JSCompiler_inline_result.memoizedState = action;
        return [initialStateProp, ssrFormState, false];
      }
      function updateActionState(action) {
        var stateHook = updateWorkInProgressHook();
        return updateActionStateImpl(stateHook, currentHook, action);
      }
      function updateActionStateImpl(stateHook, currentStateHook, action) {
        currentStateHook = updateReducerImpl(
          stateHook,
          currentStateHook,
          actionStateReducer
        )[0];
        stateHook = updateReducer(basicStateReducer)[0];
        if ("object" === typeof currentStateHook && null !== currentStateHook && "function" === typeof currentStateHook.then)
          try {
            var state = useThenable(currentStateHook);
          } catch (x) {
            if (x === SuspenseException) throw SuspenseActionException;
            throw x;
          }
        else state = currentStateHook;
        currentStateHook = updateWorkInProgressHook();
        var actionQueue = currentStateHook.queue, dispatch = actionQueue.dispatch;
        action !== currentStateHook.memoizedState && (currentlyRenderingFiber.flags |= 2048, pushSimpleEffect(
          9,
          { destroy: void 0 },
          actionStateActionEffect.bind(null, actionQueue, action),
          null
        ));
        return [state, dispatch, stateHook];
      }
      function actionStateActionEffect(actionQueue, action) {
        actionQueue.action = action;
      }
      function rerenderActionState(action) {
        var stateHook = updateWorkInProgressHook(), currentStateHook = currentHook;
        if (null !== currentStateHook)
          return updateActionStateImpl(stateHook, currentStateHook, action);
        updateWorkInProgressHook();
        stateHook = stateHook.memoizedState;
        currentStateHook = updateWorkInProgressHook();
        var dispatch = currentStateHook.queue.dispatch;
        currentStateHook.memoizedState = action;
        return [stateHook, dispatch, false];
      }
      function pushSimpleEffect(tag, inst, create, deps) {
        tag = { tag, create, deps, inst, next: null };
        inst = currentlyRenderingFiber.updateQueue;
        null === inst && (inst = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = inst);
        create = inst.lastEffect;
        null === create ? inst.lastEffect = tag.next = tag : (deps = create.next, create.next = tag, tag.next = deps, inst.lastEffect = tag);
        return tag;
      }
      function updateRef() {
        return updateWorkInProgressHook().memoizedState;
      }
      function mountEffectImpl(fiberFlags, hookFlags, create, deps) {
        var hook = mountWorkInProgressHook();
        currentlyRenderingFiber.flags |= fiberFlags;
        hook.memoizedState = pushSimpleEffect(
          1 | hookFlags,
          { destroy: void 0 },
          create,
          void 0 === deps ? null : deps
        );
      }
      function updateEffectImpl(fiberFlags, hookFlags, create, deps) {
        var hook = updateWorkInProgressHook();
        deps = void 0 === deps ? null : deps;
        var inst = hook.memoizedState.inst;
        null !== currentHook && null !== deps && areHookInputsEqual(deps, currentHook.memoizedState.deps) ? hook.memoizedState = pushSimpleEffect(hookFlags, inst, create, deps) : (currentlyRenderingFiber.flags |= fiberFlags, hook.memoizedState = pushSimpleEffect(
          1 | hookFlags,
          inst,
          create,
          deps
        ));
      }
      function mountEffect(create, deps) {
        mountEffectImpl(8390656, 8, create, deps);
      }
      function updateEffect(create, deps) {
        updateEffectImpl(2048, 8, create, deps);
      }
      function useEffectEventImpl(payload) {
        currentlyRenderingFiber.flags |= 4;
        var componentUpdateQueue = currentlyRenderingFiber.updateQueue;
        if (null === componentUpdateQueue)
          componentUpdateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = componentUpdateQueue, componentUpdateQueue.events = [payload];
        else {
          var events = componentUpdateQueue.events;
          null === events ? componentUpdateQueue.events = [payload] : events.push(payload);
        }
      }
      function updateEvent(callback) {
        var ref = updateWorkInProgressHook().memoizedState;
        useEffectEventImpl({ ref, nextImpl: callback });
        return function() {
          if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
          return ref.impl.apply(void 0, arguments);
        };
      }
      function updateInsertionEffect(create, deps) {
        return updateEffectImpl(4, 2, create, deps);
      }
      function updateLayoutEffect(create, deps) {
        return updateEffectImpl(4, 4, create, deps);
      }
      function imperativeHandleEffect(create, ref) {
        if ("function" === typeof ref) {
          create = create();
          var refCleanup = ref(create);
          return function() {
            "function" === typeof refCleanup ? refCleanup() : ref(null);
          };
        }
        if (null !== ref && void 0 !== ref)
          return create = create(), ref.current = create, function() {
            ref.current = null;
          };
      }
      function updateImperativeHandle(ref, create, deps) {
        deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
        updateEffectImpl(4, 4, imperativeHandleEffect.bind(null, create, ref), deps);
      }
      function mountDebugValue() {
      }
      function updateCallback(callback, deps) {
        var hook = updateWorkInProgressHook();
        deps = void 0 === deps ? null : deps;
        var prevState = hook.memoizedState;
        if (null !== deps && areHookInputsEqual(deps, prevState[1]))
          return prevState[0];
        hook.memoizedState = [callback, deps];
        return callback;
      }
      function updateMemo(nextCreate, deps) {
        var hook = updateWorkInProgressHook();
        deps = void 0 === deps ? null : deps;
        var prevState = hook.memoizedState;
        if (null !== deps && areHookInputsEqual(deps, prevState[1]))
          return prevState[0];
        prevState = nextCreate();
        if (shouldDoubleInvokeUserFnsInHooksDEV) {
          setIsStrictModeForDevtools(true);
          try {
            nextCreate();
          } finally {
            setIsStrictModeForDevtools(false);
          }
        }
        hook.memoizedState = [prevState, deps];
        return prevState;
      }
      function mountDeferredValueImpl(hook, value, initialValue) {
        if (void 0 === initialValue || 0 !== (renderLanes & 1073741824) && 0 === (workInProgressRootRenderLanes & 261930))
          return hook.memoizedState = value;
        hook.memoizedState = initialValue;
        hook = requestDeferredLane();
        currentlyRenderingFiber.lanes |= hook;
        workInProgressRootSkippedLanes |= hook;
        return initialValue;
      }
      function updateDeferredValueImpl(hook, prevValue, value, initialValue) {
        if (objectIs(value, prevValue)) return value;
        if (null !== currentTreeHiddenStackCursor.current)
          return hook = mountDeferredValueImpl(hook, value, initialValue), objectIs(hook, prevValue) || (didReceiveUpdate = true), hook;
        if (0 === (renderLanes & 106) || 0 !== (renderLanes & 1073741824) && 0 === (workInProgressRootRenderLanes & 261930))
          return didReceiveUpdate = true, hook.memoizedState = value;
        hook = requestDeferredLane();
        currentlyRenderingFiber.lanes |= hook;
        workInProgressRootSkippedLanes |= hook;
        return prevValue;
      }
      function startTransition(fiber, queue, pendingState, finishedState, callback) {
        var previousPriority = ReactDOMSharedInternals.p;
        ReactDOMSharedInternals.p = 0 !== previousPriority && 8 > previousPriority ? previousPriority : 8;
        var prevTransition = ReactSharedInternals.T, currentTransition = {};
        currentTransition.types = null !== prevTransition ? prevTransition.types : null;
        ReactSharedInternals.T = currentTransition;
        dispatchOptimisticSetState(fiber, false, queue, pendingState);
        try {
          var returnValue = callback(), onStartTransitionFinish = ReactSharedInternals.S;
          null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
          if (null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then) {
            var thenableForFinishedState = chainThenableValue(
              returnValue,
              finishedState
            );
            dispatchSetStateInternal(
              fiber,
              queue,
              thenableForFinishedState,
              requestUpdateLane(fiber)
            );
          } else
            dispatchSetStateInternal(
              fiber,
              queue,
              finishedState,
              requestUpdateLane(fiber)
            );
        } catch (error) {
          dispatchSetStateInternal(
            fiber,
            queue,
            { then: function() {
            }, status: "rejected", reason: error },
            requestUpdateLane()
          );
        } finally {
          ReactDOMSharedInternals.p = previousPriority, null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
        }
      }
      function noop() {
      }
      function startHostTransition(formFiber, pendingState, action, formData) {
        if (5 !== formFiber.tag) throw Error(formatProdErrorMessage(476));
        var queue = ensureFormComponentIsStateful(formFiber).queue;
        startTransition(
          formFiber,
          queue,
          pendingState,
          sharedNotPendingObject,
          null === action ? noop : function() {
            requestFormReset$1(formFiber);
            return action(formData);
          }
        );
      }
      function ensureFormComponentIsStateful(formFiber) {
        var existingStateHook = formFiber.memoizedState;
        if (null !== existingStateHook) return existingStateHook;
        existingStateHook = {
          memoizedState: sharedNotPendingObject,
          baseState: sharedNotPendingObject,
          baseQueue: null,
          queue: {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: basicStateReducer,
            lastRenderedState: sharedNotPendingObject
          },
          next: null
        };
        var initialResetState = {};
        existingStateHook.next = {
          memoizedState: initialResetState,
          baseState: initialResetState,
          baseQueue: null,
          queue: {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: basicStateReducer,
            lastRenderedState: initialResetState
          },
          next: null
        };
        formFiber.memoizedState = existingStateHook;
        formFiber = formFiber.alternate;
        null !== formFiber && (formFiber.memoizedState = existingStateHook);
        return existingStateHook;
      }
      function requestFormReset$1(formFiber) {
        var stateHook = ensureFormComponentIsStateful(formFiber);
        null === stateHook.next && (stateHook = formFiber.alternate.memoizedState);
        dispatchSetStateInternal(
          formFiber,
          stateHook.next.queue,
          {},
          requestUpdateLane()
        );
      }
      function useHostTransitionStatus() {
        return readContext(HostTransitionContext);
      }
      function updateId() {
        return updateWorkInProgressHook().memoizedState;
      }
      function updateRefresh() {
        return updateWorkInProgressHook().memoizedState;
      }
      function refreshCache(fiber) {
        for (var provider = fiber.return; null !== provider; ) {
          switch (provider.tag) {
            case 24:
            case 3:
              var lane = requestUpdateLane();
              fiber = createUpdate(lane);
              var root$73 = enqueueUpdate(provider, fiber, lane);
              null !== root$73 && (scheduleUpdateOnFiber(root$73, provider, lane), entangleTransitions(root$73, provider, lane));
              provider = { cache: createCache() };
              fiber.payload = provider;
              return;
          }
          provider = provider.return;
        }
      }
      function dispatchReducerAction(fiber, queue, action) {
        var lane = requestUpdateLane();
        action = {
          lane,
          revertLane: 0,
          gesture: null,
          action,
          hasEagerState: false,
          eagerState: null,
          next: null
        };
        isRenderPhaseUpdate(fiber) ? enqueueRenderPhaseUpdate(queue, action) : (action = enqueueConcurrentHookUpdate(fiber, queue, action, lane), null !== action && (scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane)));
      }
      function dispatchSetState(fiber, queue, action) {
        var lane = requestUpdateLane();
        dispatchSetStateInternal(fiber, queue, action, lane);
      }
      function dispatchSetStateInternal(fiber, queue, action, lane) {
        var update = {
          lane,
          revertLane: 0,
          gesture: null,
          action,
          hasEagerState: false,
          eagerState: null,
          next: null
        };
        if (isRenderPhaseUpdate(fiber)) enqueueRenderPhaseUpdate(queue, update);
        else {
          var alternate = fiber.alternate;
          if (0 === fiber.lanes && (null === alternate || 0 === alternate.lanes) && (alternate = queue.lastRenderedReducer, null !== alternate))
            try {
              var currentState = queue.lastRenderedState, eagerState = alternate(currentState, action);
              update.hasEagerState = true;
              update.eagerState = eagerState;
              if (objectIs(eagerState, currentState))
                return enqueueUpdate$1(fiber, queue, update, 0), null === workInProgressRoot && finishQueueingConcurrentUpdates(), false;
            } catch (error) {
            } finally {
            }
          action = enqueueConcurrentHookUpdate(fiber, queue, update, lane);
          if (null !== action)
            return scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane), true;
        }
        return false;
      }
      function dispatchOptimisticSetState(fiber, throwIfDuringRender, queue, action) {
        action = {
          lane: 2,
          revertLane: requestTransitionLane(),
          gesture: null,
          action,
          hasEagerState: false,
          eagerState: null,
          next: null
        };
        if (isRenderPhaseUpdate(fiber)) {
          if (throwIfDuringRender) throw Error(formatProdErrorMessage(479));
        } else
          throwIfDuringRender = enqueueConcurrentHookUpdate(
            fiber,
            queue,
            action,
            2
          ), null !== throwIfDuringRender && scheduleUpdateOnFiber(throwIfDuringRender, fiber, 2);
      }
      function isRenderPhaseUpdate(fiber) {
        var alternate = fiber.alternate;
        return fiber === currentlyRenderingFiber || null !== alternate && alternate === currentlyRenderingFiber;
      }
      function enqueueRenderPhaseUpdate(queue, update) {
        didScheduleRenderPhaseUpdateDuringThisPass = didScheduleRenderPhaseUpdate = true;
        var pending = queue.pending;
        null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
        queue.pending = update;
      }
      function entangleTransitionUpdate(root2, queue, lane) {
        if (0 !== (lane & 4194048)) {
          var queueLanes = queue.lanes;
          queueLanes &= root2.pendingLanes;
          lane |= queueLanes;
          queue.lanes = lane;
          markRootEntangled(root2, lane);
        }
      }
      var ContextOnlyDispatcher = {
        readContext,
        use,
        useCallback: throwInvalidHookError,
        useContext: throwInvalidHookError,
        useEffect: throwInvalidHookError,
        useImperativeHandle: throwInvalidHookError,
        useLayoutEffect: throwInvalidHookError,
        useInsertionEffect: throwInvalidHookError,
        useMemo: throwInvalidHookError,
        useReducer: throwInvalidHookError,
        useRef: throwInvalidHookError,
        useState: throwInvalidHookError,
        useDebugValue: throwInvalidHookError,
        useDeferredValue: throwInvalidHookError,
        useTransition: throwInvalidHookError,
        useSyncExternalStore: throwInvalidHookError,
        useId: throwInvalidHookError,
        useHostTransitionStatus: throwInvalidHookError,
        useFormState: throwInvalidHookError,
        useActionState: throwInvalidHookError,
        useOptimistic: throwInvalidHookError,
        useMemoCache: throwInvalidHookError,
        useCacheRefresh: throwInvalidHookError,
        useEffectEvent: throwInvalidHookError
      };
      var HooksDispatcherOnMount = {
        readContext,
        use,
        useCallback: function(callback, deps) {
          mountWorkInProgressHook().memoizedState = [
            callback,
            void 0 === deps ? null : deps
          ];
          return callback;
        },
        useContext: readContext,
        useEffect: mountEffect,
        useImperativeHandle: function(ref, create, deps) {
          deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
          mountEffectImpl(
            4194308,
            4,
            imperativeHandleEffect.bind(null, create, ref),
            deps
          );
        },
        useLayoutEffect: function(create, deps) {
          return mountEffectImpl(4194308, 4, create, deps);
        },
        useInsertionEffect: function(create, deps) {
          mountEffectImpl(4, 2, create, deps);
        },
        useMemo: function(nextCreate, deps) {
          var hook = mountWorkInProgressHook();
          deps = void 0 === deps ? null : deps;
          var nextValue = nextCreate();
          if (shouldDoubleInvokeUserFnsInHooksDEV) {
            setIsStrictModeForDevtools(true);
            try {
              nextCreate();
            } finally {
              setIsStrictModeForDevtools(false);
            }
          }
          hook.memoizedState = [nextValue, deps];
          return nextValue;
        },
        useReducer: function(reducer, initialArg, init) {
          var hook = mountWorkInProgressHook();
          if (void 0 !== init) {
            var initialState = init(initialArg);
            if (shouldDoubleInvokeUserFnsInHooksDEV) {
              setIsStrictModeForDevtools(true);
              try {
                init(initialArg);
              } finally {
                setIsStrictModeForDevtools(false);
              }
            }
          } else initialState = initialArg;
          hook.memoizedState = hook.baseState = initialState;
          reducer = {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: reducer,
            lastRenderedState: initialState
          };
          hook.queue = reducer;
          reducer = reducer.dispatch = dispatchReducerAction.bind(
            null,
            currentlyRenderingFiber,
            reducer
          );
          return [hook.memoizedState, reducer];
        },
        useRef: function(initialValue) {
          var hook = mountWorkInProgressHook();
          initialValue = { current: initialValue };
          return hook.memoizedState = initialValue;
        },
        useState: function(initialState) {
          initialState = mountStateImpl(initialState);
          var queue = initialState.queue, dispatch = dispatchSetState.bind(null, currentlyRenderingFiber, queue);
          queue.dispatch = dispatch;
          return [initialState.memoizedState, dispatch];
        },
        useDebugValue: mountDebugValue,
        useDeferredValue: function(value, initialValue) {
          var hook = mountWorkInProgressHook();
          return mountDeferredValueImpl(hook, value, initialValue);
        },
        useTransition: function() {
          var stateHook = mountStateImpl(false);
          stateHook = startTransition.bind(
            null,
            currentlyRenderingFiber,
            stateHook.queue,
            true,
            false
          );
          mountWorkInProgressHook().memoizedState = stateHook;
          return [false, stateHook];
        },
        useSyncExternalStore: function(subscribe, getSnapshot, getServerSnapshot) {
          var fiber = currentlyRenderingFiber, hook = mountWorkInProgressHook();
          if (isHydrating) {
            if (void 0 === getServerSnapshot)
              throw Error(formatProdErrorMessage(407));
            getServerSnapshot = getServerSnapshot();
          } else {
            getServerSnapshot = getSnapshot();
            if (null === workInProgressRoot)
              throw Error(formatProdErrorMessage(349));
            0 !== (workInProgressRootRenderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
          }
          hook.memoizedState = getServerSnapshot;
          var inst = { value: getServerSnapshot, getSnapshot };
          hook.queue = inst;
          mountEffect(subscribeToStore.bind(null, fiber, inst, subscribe), [
            subscribe
          ]);
          fiber.flags |= 2048;
          pushSimpleEffect(
            9,
            { destroy: void 0 },
            updateStoreInstance.bind(
              null,
              fiber,
              inst,
              getServerSnapshot,
              getSnapshot
            ),
            null
          );
          return getServerSnapshot;
        },
        useId: function() {
          var hook = mountWorkInProgressHook(), identifierPrefix = workInProgressRoot.identifierPrefix;
          if (isHydrating) {
            var JSCompiler_inline_result = treeContextOverflow;
            var idWithLeadingBit = treeContextId;
            JSCompiler_inline_result = (idWithLeadingBit & ~(1 << 32 - clz32(idWithLeadingBit) - 1)).toString(32) + JSCompiler_inline_result;
            identifierPrefix = "_" + identifierPrefix + "R_" + JSCompiler_inline_result;
            JSCompiler_inline_result = localIdCounter++;
            0 < JSCompiler_inline_result && (identifierPrefix += "H" + JSCompiler_inline_result.toString(32));
            identifierPrefix += "_";
          } else
            JSCompiler_inline_result = globalClientIdCounter++, identifierPrefix = "_" + identifierPrefix + "r_" + JSCompiler_inline_result.toString(32) + "_";
          return hook.memoizedState = identifierPrefix;
        },
        useHostTransitionStatus,
        useFormState: mountActionState,
        useActionState: mountActionState,
        useOptimistic: function(passthrough) {
          var hook = mountWorkInProgressHook();
          hook.memoizedState = hook.baseState = passthrough;
          var queue = {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: null,
            lastRenderedState: null
          };
          hook.queue = queue;
          hook = dispatchOptimisticSetState.bind(
            null,
            currentlyRenderingFiber,
            true,
            queue
          );
          queue.dispatch = hook;
          return [passthrough, hook];
        },
        useMemoCache,
        useCacheRefresh: function() {
          return mountWorkInProgressHook().memoizedState = refreshCache.bind(
            null,
            currentlyRenderingFiber
          );
        },
        useEffectEvent: function(callback) {
          var hook = mountWorkInProgressHook(), ref = { impl: callback };
          hook.memoizedState = ref;
          return function() {
            if (0 !== (executionContext & 2))
              throw Error(formatProdErrorMessage(440));
            return ref.impl.apply(void 0, arguments);
          };
        }
      };
      var HooksDispatcherOnUpdate = {
        readContext,
        use,
        useCallback: updateCallback,
        useContext: readContext,
        useEffect: updateEffect,
        useImperativeHandle: updateImperativeHandle,
        useInsertionEffect: updateInsertionEffect,
        useLayoutEffect: updateLayoutEffect,
        useMemo: updateMemo,
        useReducer: updateReducer,
        useRef: updateRef,
        useState: function() {
          return updateReducer(basicStateReducer);
        },
        useDebugValue: mountDebugValue,
        useDeferredValue: function(value, initialValue) {
          var hook = updateWorkInProgressHook();
          return updateDeferredValueImpl(
            hook,
            currentHook.memoizedState,
            value,
            initialValue
          );
        },
        useTransition: function() {
          var booleanOrThenable = updateReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
          return [
            "boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable),
            start
          ];
        },
        useSyncExternalStore: updateSyncExternalStore,
        useId: updateId,
        useHostTransitionStatus,
        useFormState: updateActionState,
        useActionState: updateActionState,
        useOptimistic: function(passthrough, reducer) {
          var hook = updateWorkInProgressHook();
          return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
        },
        useMemoCache,
        useCacheRefresh: updateRefresh,
        useEffectEvent: updateEvent
      };
      var HooksDispatcherOnRerender = {
        readContext,
        use,
        useCallback: updateCallback,
        useContext: readContext,
        useEffect: updateEffect,
        useImperativeHandle: updateImperativeHandle,
        useInsertionEffect: updateInsertionEffect,
        useLayoutEffect: updateLayoutEffect,
        useMemo: updateMemo,
        useReducer: rerenderReducer,
        useRef: updateRef,
        useState: function() {
          return rerenderReducer(basicStateReducer);
        },
        useDebugValue: mountDebugValue,
        useDeferredValue: function(value, initialValue) {
          var hook = updateWorkInProgressHook();
          return null === currentHook ? mountDeferredValueImpl(hook, value, initialValue) : updateDeferredValueImpl(
            hook,
            currentHook.memoizedState,
            value,
            initialValue
          );
        },
        useTransition: function() {
          var booleanOrThenable = rerenderReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
          return [
            "boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable),
            start
          ];
        },
        useSyncExternalStore: updateSyncExternalStore,
        useId: updateId,
        useHostTransitionStatus,
        useFormState: rerenderActionState,
        useActionState: rerenderActionState,
        useOptimistic: function(passthrough, reducer) {
          var hook = updateWorkInProgressHook();
          if (null !== currentHook)
            return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
          hook.baseState = passthrough;
          return [passthrough, hook.queue.dispatch];
        },
        useMemoCache,
        useCacheRefresh: updateRefresh,
        useEffectEvent: updateEvent
      };
      function applyDerivedStateFromProps(workInProgress2, ctor, getDerivedStateFromProps, nextProps) {
        ctor = workInProgress2.memoizedState;
        getDerivedStateFromProps = getDerivedStateFromProps(nextProps, ctor);
        getDerivedStateFromProps = null === getDerivedStateFromProps || void 0 === getDerivedStateFromProps ? ctor : assign({}, ctor, getDerivedStateFromProps);
        workInProgress2.memoizedState = getDerivedStateFromProps;
        0 === workInProgress2.lanes && (workInProgress2.updateQueue.baseState = getDerivedStateFromProps);
      }
      var classComponentUpdater = {
        enqueueSetState: function(inst, payload, callback) {
          inst = inst._reactInternals;
          var lane = requestUpdateLane(), update = createUpdate(lane);
          update.payload = payload;
          void 0 !== callback && null !== callback && (update.callback = callback);
          payload = enqueueUpdate(inst, update, lane);
          null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
        },
        enqueueReplaceState: function(inst, payload, callback) {
          inst = inst._reactInternals;
          var lane = requestUpdateLane(), update = createUpdate(lane);
          update.tag = 1;
          update.payload = payload;
          void 0 !== callback && null !== callback && (update.callback = callback);
          payload = enqueueUpdate(inst, update, lane);
          null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
        },
        enqueueForceUpdate: function(inst, callback) {
          inst = inst._reactInternals;
          var lane = requestUpdateLane(), update = createUpdate(lane);
          update.tag = 2;
          void 0 !== callback && null !== callback && (update.callback = callback);
          callback = enqueueUpdate(inst, update, lane);
          null !== callback && (scheduleUpdateOnFiber(callback, inst, lane), entangleTransitions(callback, inst, lane));
        }
      };
      function checkShouldComponentUpdate(workInProgress2, ctor, oldProps, newProps, oldState, newState, nextContext) {
        workInProgress2 = workInProgress2.stateNode;
        return "function" === typeof workInProgress2.shouldComponentUpdate ? workInProgress2.shouldComponentUpdate(newProps, newState, nextContext) : ctor.prototype && ctor.prototype.isPureReactComponent ? !shallowEqual(oldProps, newProps) || !shallowEqual(oldState, newState) : true;
      }
      function callComponentWillReceiveProps(workInProgress2, instance, newProps, nextContext) {
        workInProgress2 = instance.state;
        "function" === typeof instance.componentWillReceiveProps && instance.componentWillReceiveProps(newProps, nextContext);
        "function" === typeof instance.UNSAFE_componentWillReceiveProps && instance.UNSAFE_componentWillReceiveProps(newProps, nextContext);
        instance.state !== workInProgress2 && classComponentUpdater.enqueueReplaceState(instance, instance.state, null);
      }
      function resolveClassComponentProps(Component, baseProps) {
        var newProps = baseProps;
        if ("ref" in baseProps) {
          newProps = {};
          for (var propName in baseProps)
            "ref" !== propName && (newProps[propName] = baseProps[propName]);
        }
        if (Component = Component.defaultProps) {
          newProps === baseProps && (newProps = assign({}, newProps));
          for (var propName$77 in Component)
            void 0 === newProps[propName$77] && (newProps[propName$77] = Component[propName$77]);
        }
        return newProps;
      }
      function defaultOnUncaughtError(error) {
        reportGlobalError(error);
      }
      function defaultOnCaughtError(error) {
        console.error(error);
      }
      function defaultOnRecoverableError(error) {
        reportGlobalError(error);
      }
      function logUncaughtError(root2, errorInfo) {
        try {
          var onUncaughtError = root2.onUncaughtError;
          onUncaughtError(errorInfo.value, { componentStack: errorInfo.stack });
        } catch (e$78) {
          setTimeout(function() {
            throw e$78;
          });
        }
      }
      function logCaughtError(root2, boundary, errorInfo) {
        try {
          var onCaughtError = root2.onCaughtError;
          onCaughtError(errorInfo.value, {
            componentStack: errorInfo.stack,
            errorBoundary: 1 === boundary.tag ? boundary.stateNode : null
          });
        } catch (e$79) {
          setTimeout(function() {
            throw e$79;
          });
        }
      }
      function createRootErrorUpdate(root2, errorInfo, lane) {
        lane = createUpdate(lane);
        lane.tag = 3;
        lane.payload = { element: null };
        lane.callback = function() {
          logUncaughtError(root2, errorInfo);
        };
        return lane;
      }
      function createClassErrorUpdate(lane) {
        lane = createUpdate(lane);
        lane.tag = 3;
        return lane;
      }
      function initializeClassErrorUpdate(update, root2, fiber, errorInfo) {
        var getDerivedStateFromError = fiber.type.getDerivedStateFromError;
        if ("function" === typeof getDerivedStateFromError) {
          var error = errorInfo.value;
          update.payload = function() {
            return getDerivedStateFromError(error);
          };
          update.callback = function() {
            logCaughtError(root2, fiber, errorInfo);
          };
        }
        var inst = fiber.stateNode;
        null !== inst && "function" === typeof inst.componentDidCatch && (update.callback = function() {
          logCaughtError(root2, fiber, errorInfo);
          "function" !== typeof getDerivedStateFromError && (null === legacyErrorBoundariesThatAlreadyFailed ? legacyErrorBoundariesThatAlreadyFailed = /* @__PURE__ */ new Set([this]) : legacyErrorBoundariesThatAlreadyFailed.add(this));
          var stack = errorInfo.stack;
          this.componentDidCatch(errorInfo.value, {
            componentStack: null !== stack ? stack : ""
          });
        });
      }
      function throwException(root2, returnFiber, sourceFiber, value, rootRenderLanes) {
        sourceFiber.flags |= 32768;
        if (null !== value && "object" === typeof value && "function" === typeof value.then) {
          returnFiber = sourceFiber.alternate;
          null !== returnFiber && propagateParentContextChanges(
            returnFiber,
            sourceFiber,
            rootRenderLanes,
            true
          );
          sourceFiber = suspenseHandlerStackCursor.current;
          if (null !== sourceFiber) {
            switch (sourceFiber.tag) {
              case 31:
              case 13:
              case 19:
                return null === shellBoundary ? renderDidSuspendDelayIfPossible() : null === sourceFiber.alternate && 0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 3), sourceFiber.flags &= -257, sourceFiber.flags |= 65536, sourceFiber.lanes = rootRenderLanes, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? sourceFiber.updateQueue = /* @__PURE__ */ new Set([value]) : returnFiber.add(value), attachPingListener(root2, value, rootRenderLanes)), false;
              case 22:
                return sourceFiber.flags |= 65536, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? (returnFiber = {
                  transitions: null,
                  markerInstances: null,
                  retryQueue: /* @__PURE__ */ new Set([value])
                }, sourceFiber.updateQueue = returnFiber) : (sourceFiber = returnFiber.retryQueue, null === sourceFiber ? returnFiber.retryQueue = /* @__PURE__ */ new Set([value]) : sourceFiber.add(value)), attachPingListener(root2, value, rootRenderLanes)), false;
            }
            throw Error(formatProdErrorMessage(435, sourceFiber.tag));
          }
          attachPingListener(root2, value, rootRenderLanes);
          renderDidSuspendDelayIfPossible();
          return false;
        }
        if (isHydrating)
          return returnFiber = suspenseHandlerStackCursor.current, null !== returnFiber ? (0 === (returnFiber.flags & 65536) && (returnFiber.flags |= 256), returnFiber.flags |= 65536, returnFiber.lanes = rootRenderLanes, value !== HydrationMismatchException && (root2 = Error(formatProdErrorMessage(422), { cause: value }), queueHydrationError(createCapturedValueAtFiber(root2, sourceFiber)))) : (value !== HydrationMismatchException && (returnFiber = Error(formatProdErrorMessage(423), {
            cause: value
          }), queueHydrationError(
            createCapturedValueAtFiber(returnFiber, sourceFiber)
          )), root2 = root2.current.alternate, root2.flags |= 65536, rootRenderLanes &= -rootRenderLanes, root2.lanes |= rootRenderLanes, value = createCapturedValueAtFiber(value, sourceFiber), rootRenderLanes = createRootErrorUpdate(
            root2.stateNode,
            value,
            rootRenderLanes
          ), enqueueCapturedUpdate(root2, rootRenderLanes), 4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2)), false;
        var wrapperError = Error(formatProdErrorMessage(520), { cause: value });
        wrapperError = createCapturedValueAtFiber(wrapperError, sourceFiber);
        null === workInProgressRootConcurrentErrors ? workInProgressRootConcurrentErrors = [wrapperError] : workInProgressRootConcurrentErrors.push(wrapperError);
        4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2);
        if (null === returnFiber) return true;
        value = createCapturedValueAtFiber(value, sourceFiber);
        sourceFiber = returnFiber;
        do {
          switch (sourceFiber.tag) {
            case 3:
              return sourceFiber.flags |= 65536, root2 = rootRenderLanes & -rootRenderLanes, sourceFiber.lanes |= root2, root2 = createRootErrorUpdate(sourceFiber.stateNode, value, root2), enqueueCapturedUpdate(sourceFiber, root2), false;
            case 1:
              returnFiber = sourceFiber.type;
              wrapperError = sourceFiber.stateNode;
              if (0 === (sourceFiber.flags & 128) && ("function" === typeof returnFiber.getDerivedStateFromError || null !== wrapperError && "function" === typeof wrapperError.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(wrapperError))))
                return sourceFiber.flags |= 65536, rootRenderLanes &= -rootRenderLanes, sourceFiber.lanes |= rootRenderLanes, rootRenderLanes = createClassErrorUpdate(rootRenderLanes), initializeClassErrorUpdate(
                  rootRenderLanes,
                  root2,
                  sourceFiber,
                  value
                ), enqueueCapturedUpdate(sourceFiber, rootRenderLanes), false;
              break;
            case 22:
              if (null !== sourceFiber.memoizedState)
                return sourceFiber.flags |= 65536, false;
          }
          sourceFiber = sourceFiber.return;
        } while (null !== sourceFiber);
        return false;
      }
      var SelectiveHydrationException = Error(formatProdErrorMessage(461));
      var didReceiveUpdate = false;
      function reconcileChildren(current, workInProgress2, nextChildren, renderLanes2) {
        workInProgress2.child = null === current ? mountChildFibers(workInProgress2, null, nextChildren, renderLanes2) : reconcileChildFibers(
          workInProgress2,
          current.child,
          nextChildren,
          renderLanes2
        );
      }
      function updateForwardRef(current, workInProgress2, Component, nextProps, renderLanes2) {
        Component = Component.render;
        var ref = workInProgress2.ref;
        if ("ref" in nextProps) {
          var propsWithoutRef = {};
          for (var key in nextProps)
            "ref" !== key && (propsWithoutRef[key] = nextProps[key]);
        } else propsWithoutRef = nextProps;
        prepareToReadContext(workInProgress2);
        nextProps = renderWithHooks(
          current,
          workInProgress2,
          Component,
          propsWithoutRef,
          ref,
          renderLanes2
        );
        key = checkDidRenderIdHook();
        if (null !== current && !didReceiveUpdate)
          return bailoutHooks(current, workInProgress2, renderLanes2), bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
        isHydrating && key && pushMaterializedTreeId(workInProgress2);
        workInProgress2.flags |= 1;
        reconcileChildren(current, workInProgress2, nextProps, renderLanes2);
        return workInProgress2.child;
      }
      function updateMemoComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
        if (null === current) {
          var type = Component.type;
          if ("function" === typeof type && !shouldConstruct(type) && void 0 === type.defaultProps && null === Component.compare)
            return workInProgress2.tag = 15, workInProgress2.type = type, updateSimpleMemoComponent(
              current,
              workInProgress2,
              type,
              nextProps,
              renderLanes2
            );
          current = createFiberFromTypeAndProps(
            Component.type,
            null,
            nextProps,
            workInProgress2,
            workInProgress2.mode,
            renderLanes2
          );
          current.ref = workInProgress2.ref;
          current.return = workInProgress2;
          return workInProgress2.child = current;
        }
        type = current.child;
        if (!checkScheduledUpdateOrContext(current, renderLanes2)) {
          var prevProps = type.memoizedProps;
          Component = Component.compare;
          Component = null !== Component ? Component : shallowEqual;
          if (Component(prevProps, nextProps) && current.ref === workInProgress2.ref)
            return bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
        }
        workInProgress2.flags |= 1;
        current = createWorkInProgress(type, nextProps);
        current.ref = workInProgress2.ref;
        current.return = workInProgress2;
        return workInProgress2.child = current;
      }
      function updateSimpleMemoComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
        if (null !== current) {
          var prevProps = current.memoizedProps;
          if (shallowEqual(prevProps, nextProps) && current.ref === workInProgress2.ref)
            if (didReceiveUpdate = false, workInProgress2.pendingProps = nextProps = prevProps, checkScheduledUpdateOrContext(current, renderLanes2))
              0 !== (current.flags & 131072) && (didReceiveUpdate = true);
            else
              return workInProgress2.lanes = current.lanes, bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
        }
        return updateFunctionComponent(
          current,
          workInProgress2,
          Component,
          nextProps,
          renderLanes2
        );
      }
      function updateOffscreenComponent(current, workInProgress2, renderLanes2, nextProps) {
        var nextChildren = nextProps.children, prevState = null !== current ? current.memoizedState : null;
        null === current && null === workInProgress2.stateNode && (workInProgress2.stateNode = {
          _visibility: 1,
          _pendingMarkers: null,
          _retryCache: null,
          _transitions: null
        });
        if ("hidden" === nextProps.mode) {
          if (0 !== (workInProgress2.flags & 128)) {
            prevState = null !== prevState ? prevState.baseLanes | renderLanes2 : renderLanes2;
            if (null !== current) {
              nextProps = workInProgress2.child = current.child;
              for (nextChildren = 0; null !== nextProps; )
                nextChildren = nextChildren | nextProps.lanes | nextProps.childLanes, nextProps = nextProps.sibling;
              nextProps = nextChildren & ~prevState;
            } else nextProps = 0, workInProgress2.child = null;
            return deferHiddenOffscreenComponent(
              current,
              workInProgress2,
              prevState,
              renderLanes2,
              nextProps
            );
          }
          if (0 !== (renderLanes2 & 536870912))
            workInProgress2.memoizedState = { baseLanes: 0, cachePool: null }, null !== current && pushTransition(
              workInProgress2,
              null !== prevState ? prevState.cachePool : null
            ), null !== prevState ? pushHiddenContext(workInProgress2, prevState) : reuseHiddenContextOnStack(), pushOffscreenSuspenseHandler(workInProgress2);
          else
            return nextProps = workInProgress2.lanes = 536870912, deferHiddenOffscreenComponent(
              current,
              workInProgress2,
              null !== prevState ? prevState.baseLanes | renderLanes2 : renderLanes2,
              renderLanes2,
              nextProps
            );
        } else
          null !== prevState ? (pushTransition(workInProgress2, prevState.cachePool), pushHiddenContext(workInProgress2, prevState), reuseSuspenseHandlerOnStack(), workInProgress2.memoizedState = null) : (null !== current && pushTransition(workInProgress2, null), reuseHiddenContextOnStack(), reuseSuspenseHandlerOnStack());
        reconcileChildren(current, workInProgress2, nextChildren, renderLanes2);
        return workInProgress2.child;
      }
      function bailoutOffscreenComponent(current, workInProgress2) {
        null !== current && 22 === current.tag || null !== workInProgress2.stateNode || (workInProgress2.stateNode = {
          _visibility: 1,
          _pendingMarkers: null,
          _retryCache: null,
          _transitions: null
        });
        return workInProgress2.sibling;
      }
      function deferHiddenOffscreenComponent(current, workInProgress2, nextBaseLanes, renderLanes2, remainingChildLanes) {
        var JSCompiler_inline_result = peekCacheFromPool();
        JSCompiler_inline_result = null === JSCompiler_inline_result ? null : { parent: CacheContext._currentValue, pool: JSCompiler_inline_result };
        workInProgress2.memoizedState = {
          baseLanes: nextBaseLanes,
          cachePool: JSCompiler_inline_result
        };
        null !== current && pushTransition(workInProgress2, null);
        reuseHiddenContextOnStack();
        pushOffscreenSuspenseHandler(workInProgress2);
        null !== current && propagateParentContextChanges(current, workInProgress2, renderLanes2, true);
        workInProgress2.childLanes = remainingChildLanes;
        return null;
      }
      function mountActivityChildren(workInProgress2, nextProps) {
        nextProps = mountWorkInProgressOffscreenFiber(
          { mode: nextProps.mode, children: nextProps.children },
          workInProgress2.mode
        );
        nextProps.ref = workInProgress2.ref;
        workInProgress2.child = nextProps;
        nextProps.return = workInProgress2;
        return nextProps;
      }
      function retryActivityComponentWithoutHydrating(current, workInProgress2, renderLanes2) {
        reconcileChildFibers(workInProgress2, current.child, null, renderLanes2);
        current = mountActivityChildren(workInProgress2, workInProgress2.pendingProps);
        current.flags |= 2;
        popSuspenseHandler(workInProgress2);
        workInProgress2.memoizedState = null;
        return current;
      }
      function updateActivityComponent(current, workInProgress2, renderLanes2) {
        var nextProps = workInProgress2.pendingProps, didSuspend = 0 !== (workInProgress2.flags & 128);
        workInProgress2.flags &= -129;
        if (null === current) {
          if (isHydrating) {
            if ("hidden" === nextProps.mode)
              return current = mountActivityChildren(workInProgress2, nextProps), workInProgress2.lanes = 536870912, current.memoizedState = { baseLanes: 0, cachePool: null }, bailoutOffscreenComponent(null, current);
            pushDehydratedActivitySuspenseHandler(workInProgress2);
            (current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(
              current,
              rootOrSingletonContext
            ), current = null !== current && "&" === current.data ? current : null, null !== current && (workInProgress2.memoizedState = {
              dehydrated: current,
              treeContext: null !== treeContextProvider ? { id: treeContextId, overflow: treeContextOverflow } : null,
              retryLane: 536870912,
              hydrationErrors: null
            }, renderLanes2 = createFiberFromDehydratedFragment(current), renderLanes2.return = workInProgress2, workInProgress2.child = renderLanes2, hydrationParentFiber = workInProgress2, nextHydratableInstance = null)) : current = null;
            if (null === current) throw throwOnHydrationMismatch(workInProgress2);
            workInProgress2.lanes = 536870912;
            return null;
          }
          return mountActivityChildren(workInProgress2, nextProps);
        }
        var prevState = current.memoizedState;
        if (null !== prevState) {
          var dehydrated = prevState.dehydrated;
          pushDehydratedActivitySuspenseHandler(workInProgress2);
          if (didSuspend)
            if (workInProgress2.flags & 256)
              workInProgress2.flags &= -257, workInProgress2 = retryActivityComponentWithoutHydrating(
                current,
                workInProgress2,
                renderLanes2
              );
            else if (null !== workInProgress2.memoizedState)
              workInProgress2.child = current.child, workInProgress2.flags |= 128, workInProgress2 = null;
            else throw Error(formatProdErrorMessage(558));
          else if (didReceiveUpdate || propagateParentContextChanges(current, workInProgress2, renderLanes2, false), didSuspend = 0 !== (renderLanes2 & current.childLanes), didReceiveUpdate || didSuspend) {
            if (null === currentTreeHiddenStackCursor.current) {
              nextProps = workInProgressRoot;
              if (null !== nextProps && (dehydrated = getBumpedLaneForHydration(nextProps, renderLanes2), 0 !== dehydrated && dehydrated !== prevState.retryLane))
                throw prevState.retryLane = dehydrated, enqueueConcurrentRenderForLane(current, dehydrated), scheduleUpdateOnFiber(nextProps, current, dehydrated), SelectiveHydrationException;
              renderDidSuspendDelayIfPossible();
            }
            workInProgress2 = retryActivityComponentWithoutHydrating(
              current,
              workInProgress2,
              renderLanes2
            );
          } else
            current = prevState.treeContext, nextHydratableInstance = getNextHydratable(dehydrated.nextSibling), hydrationParentFiber = workInProgress2, isHydrating = true, hydrationErrors = null, rootOrSingletonContext = false, null !== current && restoreSuspendedTreeContext(workInProgress2, current), workInProgress2 = mountActivityChildren(workInProgress2, nextProps), workInProgress2.flags |= 134221824;
          return workInProgress2;
        }
        current = createWorkInProgress(current.child, {
          mode: nextProps.mode,
          children: nextProps.children
        });
        current.ref = workInProgress2.ref;
        workInProgress2.child = current;
        current.return = workInProgress2;
        return current;
      }
      function markRef(current, workInProgress2) {
        var ref = workInProgress2.ref;
        if (null === ref)
          null !== current && null !== current.ref && (workInProgress2.flags |= 4194816);
        else {
          if ("function" !== typeof ref && "object" !== typeof ref)
            throw Error(formatProdErrorMessage(284));
          if (null === current || current.ref !== ref)
            workInProgress2.flags |= 4194816;
        }
      }
      function updateFunctionComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
        prepareToReadContext(workInProgress2);
        Component = renderWithHooks(
          current,
          workInProgress2,
          Component,
          nextProps,
          void 0,
          renderLanes2
        );
        nextProps = checkDidRenderIdHook();
        if (null !== current && !didReceiveUpdate)
          return bailoutHooks(current, workInProgress2, renderLanes2), bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
        isHydrating && nextProps && pushMaterializedTreeId(workInProgress2);
        workInProgress2.flags |= 1;
        reconcileChildren(current, workInProgress2, Component, renderLanes2);
        return workInProgress2.child;
      }
      function replayFunctionComponent(current, workInProgress2, nextProps, Component, secondArg, renderLanes2) {
        prepareToReadContext(workInProgress2);
        workInProgress2.updateQueue = null;
        nextProps = renderWithHooksAgain(
          workInProgress2,
          Component,
          nextProps,
          secondArg
        );
        finishRenderingHooks(current);
        Component = checkDidRenderIdHook();
        if (null !== current && !didReceiveUpdate)
          return bailoutHooks(current, workInProgress2, renderLanes2), bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
        isHydrating && Component && pushMaterializedTreeId(workInProgress2);
        workInProgress2.flags |= 1;
        reconcileChildren(current, workInProgress2, nextProps, renderLanes2);
        return workInProgress2.child;
      }
      function updateClassComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
        prepareToReadContext(workInProgress2);
        if (null === workInProgress2.stateNode) {
          var context = emptyContextObject, contextType = Component.contextType;
          "object" === typeof contextType && null !== contextType && (context = readContext(contextType));
          context = new Component(nextProps, context);
          workInProgress2.memoizedState = null !== context.state && void 0 !== context.state ? context.state : null;
          context.updater = classComponentUpdater;
          workInProgress2.stateNode = context;
          context._reactInternals = workInProgress2;
          context = workInProgress2.stateNode;
          context.props = nextProps;
          context.state = workInProgress2.memoizedState;
          context.refs = {};
          initializeUpdateQueue(workInProgress2);
          contextType = Component.contextType;
          context.context = "object" === typeof contextType && null !== contextType ? readContext(contextType) : emptyContextObject;
          context.state = workInProgress2.memoizedState;
          contextType = Component.getDerivedStateFromProps;
          "function" === typeof contextType && (applyDerivedStateFromProps(
            workInProgress2,
            Component,
            contextType,
            nextProps
          ), context.state = workInProgress2.memoizedState);
          "function" === typeof Component.getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || (contextType = context.state, "function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount(), contextType !== context.state && classComponentUpdater.enqueueReplaceState(context, context.state, null), processUpdateQueue(workInProgress2, nextProps, context, renderLanes2), suspendIfUpdateReadFromEntangledAsyncAction(), context.state = workInProgress2.memoizedState);
          "function" === typeof context.componentDidMount && (workInProgress2.flags |= 4194308);
          nextProps = true;
        } else if (null === current) {
          context = workInProgress2.stateNode;
          var unresolvedOldProps = workInProgress2.memoizedProps, oldProps = resolveClassComponentProps(Component, unresolvedOldProps);
          context.props = oldProps;
          var oldContext = context.context, contextType$jscomp$0 = Component.contextType;
          contextType = emptyContextObject;
          "object" === typeof contextType$jscomp$0 && null !== contextType$jscomp$0 && (contextType = readContext(contextType$jscomp$0));
          var getDerivedStateFromProps = Component.getDerivedStateFromProps;
          contextType$jscomp$0 = "function" === typeof getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate;
          unresolvedOldProps = workInProgress2.pendingProps !== unresolvedOldProps;
          contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (unresolvedOldProps || oldContext !== contextType) && callComponentWillReceiveProps(
            workInProgress2,
            context,
            nextProps,
            contextType
          );
          hasForceUpdate = false;
          var oldState = workInProgress2.memoizedState;
          context.state = oldState;
          processUpdateQueue(workInProgress2, nextProps, context, renderLanes2);
          suspendIfUpdateReadFromEntangledAsyncAction();
          oldContext = workInProgress2.memoizedState;
          unresolvedOldProps || oldState !== oldContext || hasForceUpdate ? ("function" === typeof getDerivedStateFromProps && (applyDerivedStateFromProps(
            workInProgress2,
            Component,
            getDerivedStateFromProps,
            nextProps
          ), oldContext = workInProgress2.memoizedState), (oldProps = hasForceUpdate || checkShouldComponentUpdate(
            workInProgress2,
            Component,
            oldProps,
            nextProps,
            oldState,
            oldContext,
            contextType
          )) ? (contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || ("function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount()), "function" === typeof context.componentDidMount && (workInProgress2.flags |= 4194308)) : ("function" === typeof context.componentDidMount && (workInProgress2.flags |= 4194308), workInProgress2.memoizedProps = nextProps, workInProgress2.memoizedState = oldContext), context.props = nextProps, context.state = oldContext, context.context = contextType, nextProps = oldProps) : ("function" === typeof context.componentDidMount && (workInProgress2.flags |= 4194308), nextProps = false);
        } else {
          context = workInProgress2.stateNode;
          cloneUpdateQueue(current, workInProgress2);
          contextType = workInProgress2.memoizedProps;
          contextType$jscomp$0 = resolveClassComponentProps(Component, contextType);
          context.props = contextType$jscomp$0;
          getDerivedStateFromProps = workInProgress2.pendingProps;
          oldState = context.context;
          oldContext = Component.contextType;
          oldProps = emptyContextObject;
          "object" === typeof oldContext && null !== oldContext && (oldProps = readContext(oldContext));
          unresolvedOldProps = Component.getDerivedStateFromProps;
          (oldContext = "function" === typeof unresolvedOldProps || "function" === typeof context.getSnapshotBeforeUpdate) || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (contextType !== getDerivedStateFromProps || oldState !== oldProps) && callComponentWillReceiveProps(
            workInProgress2,
            context,
            nextProps,
            oldProps
          );
          hasForceUpdate = false;
          oldState = workInProgress2.memoizedState;
          context.state = oldState;
          processUpdateQueue(workInProgress2, nextProps, context, renderLanes2);
          suspendIfUpdateReadFromEntangledAsyncAction();
          var newState = workInProgress2.memoizedState;
          contextType !== getDerivedStateFromProps || oldState !== newState || hasForceUpdate || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies) ? ("function" === typeof unresolvedOldProps && (applyDerivedStateFromProps(
            workInProgress2,
            Component,
            unresolvedOldProps,
            nextProps
          ), newState = workInProgress2.memoizedState), (contextType$jscomp$0 = hasForceUpdate || checkShouldComponentUpdate(
            workInProgress2,
            Component,
            contextType$jscomp$0,
            nextProps,
            oldState,
            newState,
            oldProps
          ) || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies)) ? (oldContext || "function" !== typeof context.UNSAFE_componentWillUpdate && "function" !== typeof context.componentWillUpdate || ("function" === typeof context.componentWillUpdate && context.componentWillUpdate(nextProps, newState, oldProps), "function" === typeof context.UNSAFE_componentWillUpdate && context.UNSAFE_componentWillUpdate(
            nextProps,
            newState,
            oldProps
          )), "function" === typeof context.componentDidUpdate && (workInProgress2.flags |= 4), "function" === typeof context.getSnapshotBeforeUpdate && (workInProgress2.flags |= 1024)) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 1024), workInProgress2.memoizedProps = nextProps, workInProgress2.memoizedState = newState), context.props = nextProps, context.state = newState, context.context = oldProps, nextProps = contextType$jscomp$0) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 1024), nextProps = false);
        }
        context = nextProps;
        markRef(current, workInProgress2);
        nextProps = 0 !== (workInProgress2.flags & 128);
        context || nextProps ? (context = workInProgress2.stateNode, Component = nextProps && "function" !== typeof Component.getDerivedStateFromError ? null : context.render(), workInProgress2.flags |= 1, null !== current && nextProps ? (workInProgress2.child = reconcileChildFibers(
          workInProgress2,
          current.child,
          null,
          renderLanes2
        ), workInProgress2.child = reconcileChildFibers(
          workInProgress2,
          null,
          Component,
          renderLanes2
        )) : reconcileChildren(current, workInProgress2, Component, renderLanes2), workInProgress2.memoizedState = context.state, current = workInProgress2.child) : current = bailoutOnAlreadyFinishedWork(
          current,
          workInProgress2,
          renderLanes2
        );
        return current;
      }
      function mountHostRootWithoutHydrating(current, workInProgress2, nextChildren, renderLanes2) {
        resetHydrationState();
        workInProgress2.flags |= 256;
        reconcileChildren(current, workInProgress2, nextChildren, renderLanes2);
        return workInProgress2.child;
      }
      var SUSPENDED_MARKER = {
        dehydrated: null,
        treeContext: null,
        retryLane: 0,
        hydrationErrors: null
      };
      function mountSuspenseOffscreenState(renderLanes2) {
        return { baseLanes: renderLanes2, cachePool: getSuspendedCache() };
      }
      function getRemainingWorkInPrimaryTree(current, primaryTreeDidDefer, renderLanes2) {
        current = null !== current ? current.childLanes & ~renderLanes2 : 0;
        primaryTreeDidDefer && (current |= workInProgressDeferredLane);
        return current;
      }
      function updateSuspenseComponent(current, workInProgress2, renderLanes2) {
        var nextProps = workInProgress2.pendingProps, showFallback = false, didSuspend = 0 !== (workInProgress2.flags & 128), JSCompiler_temp;
        (JSCompiler_temp = didSuspend) || (JSCompiler_temp = null !== current && null === current.memoizedState ? false : 0 !== (suspenseStackCursor.current & 2));
        JSCompiler_temp && (showFallback = true, workInProgress2.flags &= -129);
        JSCompiler_temp = 0 !== (workInProgress2.flags & 32);
        workInProgress2.flags &= -33;
        if (null === current) {
          if (isHydrating) {
            showFallback ? pushPrimaryTreeSuspenseHandler(workInProgress2) : reuseSuspenseHandlerOnStack();
            (current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(
              current,
              rootOrSingletonContext
            ), current = null !== current && "&" !== current.data ? current : null, null !== current && (workInProgress2.memoizedState = {
              dehydrated: current,
              treeContext: null !== treeContextProvider ? { id: treeContextId, overflow: treeContextOverflow } : null,
              retryLane: 536870912,
              hydrationErrors: null
            }, renderLanes2 = createFiberFromDehydratedFragment(current), renderLanes2.return = workInProgress2, workInProgress2.child = renderLanes2, hydrationParentFiber = workInProgress2, nextHydratableInstance = null)) : current = null;
            if (null === current) throw throwOnHydrationMismatch(workInProgress2);
            isSuspenseInstanceFallback(current) ? workInProgress2.lanes = 32 : workInProgress2.lanes = 536870912;
            return null;
          }
          didSuspend = nextProps.children;
          nextProps = nextProps.fallback;
          if (showFallback)
            return reuseSuspenseHandlerOnStack(), showFallback = workInProgress2.mode, didSuspend = mountWorkInProgressOffscreenFiber(
              { mode: "hidden", children: didSuspend },
              showFallback
            ), nextProps = createFiberFromFragment(
              nextProps,
              showFallback,
              renderLanes2,
              null
            ), didSuspend.return = workInProgress2, nextProps.return = workInProgress2, didSuspend.sibling = nextProps, workInProgress2.child = didSuspend, nextProps = workInProgress2.child, nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes2), nextProps.childLanes = getRemainingWorkInPrimaryTree(
              current,
              JSCompiler_temp,
              renderLanes2
            ), workInProgress2.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(null, nextProps);
          pushPrimaryTreeSuspenseHandler(workInProgress2);
          return mountSuspensePrimaryChildren(workInProgress2, didSuspend);
        }
        var prevState = current.memoizedState;
        if (null !== prevState) {
          var dehydrated$96 = prevState.dehydrated;
          if (null !== dehydrated$96)
            return updateDehydratedSuspenseComponent(
              current,
              workInProgress2,
              didSuspend,
              JSCompiler_temp,
              nextProps,
              dehydrated$96,
              prevState,
              renderLanes2
            );
        }
        if (showFallback)
          return reuseSuspenseHandlerOnStack(), showFallback = nextProps.fallback, didSuspend = workInProgress2.mode, prevState = current.child, dehydrated$96 = prevState.sibling, nextProps = createWorkInProgress(prevState, {
            mode: "hidden",
            children: nextProps.children
          }), nextProps.subtreeFlags = prevState.subtreeFlags & 1206910976, null !== dehydrated$96 ? showFallback = createWorkInProgress(dehydrated$96, showFallback) : (showFallback = createFiberFromFragment(
            showFallback,
            didSuspend,
            renderLanes2,
            null
          ), showFallback.flags |= 2), showFallback.return = workInProgress2, nextProps.return = workInProgress2, nextProps.sibling = showFallback, workInProgress2.child = nextProps, bailoutOffscreenComponent(null, nextProps), nextProps = workInProgress2.child, showFallback = current.child.memoizedState, null === showFallback ? showFallback = mountSuspenseOffscreenState(renderLanes2) : (didSuspend = showFallback.cachePool, null !== didSuspend ? (prevState = CacheContext._currentValue, didSuspend = didSuspend.parent !== prevState ? { parent: prevState, pool: prevState } : didSuspend) : didSuspend = getSuspendedCache(), showFallback = {
            baseLanes: showFallback.baseLanes | renderLanes2,
            cachePool: didSuspend
          }), nextProps.memoizedState = showFallback, nextProps.childLanes = getRemainingWorkInPrimaryTree(
            current,
            JSCompiler_temp,
            renderLanes2
          ), workInProgress2.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(current.child, nextProps);
        pushPrimaryTreeSuspenseHandler(workInProgress2);
        renderLanes2 = current.child;
        current = renderLanes2.sibling;
        renderLanes2 = createWorkInProgress(renderLanes2, {
          mode: "visible",
          children: nextProps.children
        });
        renderLanes2.return = workInProgress2;
        renderLanes2.sibling = null;
        null !== current && (JSCompiler_temp = workInProgress2.deletions, null === JSCompiler_temp ? (workInProgress2.deletions = [current], workInProgress2.flags |= 16) : JSCompiler_temp.push(current));
        workInProgress2.child = renderLanes2;
        workInProgress2.memoizedState = null;
        return renderLanes2;
      }
      function mountSuspensePrimaryChildren(workInProgress2, primaryChildren) {
        primaryChildren = mountWorkInProgressOffscreenFiber(
          { mode: "visible", children: primaryChildren },
          workInProgress2.mode
        );
        primaryChildren.return = workInProgress2;
        return workInProgress2.child = primaryChildren;
      }
      function mountWorkInProgressOffscreenFiber(offscreenProps, mode) {
        offscreenProps = createFiberImplClass(22, offscreenProps, null, mode);
        offscreenProps.lanes = 0;
        return offscreenProps;
      }
      function retrySuspenseComponentWithoutHydrating(current, workInProgress2, renderLanes2) {
        reconcileChildFibers(workInProgress2, current.child, null, renderLanes2);
        current = mountSuspensePrimaryChildren(
          workInProgress2,
          workInProgress2.pendingProps.children
        );
        current.flags |= 2;
        workInProgress2.memoizedState = null;
        return current;
      }
      function updateDehydratedSuspenseComponent(current, workInProgress2, didSuspend, didPrimaryChildrenDefer, nextProps, suspenseInstance, suspenseState, renderLanes2) {
        if (didSuspend) {
          if (workInProgress2.flags & 256)
            return pushPrimaryTreeSuspenseHandler(workInProgress2), workInProgress2.flags &= -257, retrySuspenseComponentWithoutHydrating(
              current,
              workInProgress2,
              renderLanes2
            );
          if (null !== workInProgress2.memoizedState)
            return reuseSuspenseHandlerOnStack(), workInProgress2.child = current.child, workInProgress2.flags |= 128, null;
          reuseSuspenseHandlerOnStack();
          suspenseInstance = nextProps.fallback;
          suspenseState = workInProgress2.mode;
          nextProps = mountWorkInProgressOffscreenFiber(
            { mode: "visible", children: nextProps.children },
            suspenseState
          );
          suspenseInstance = createFiberFromFragment(
            suspenseInstance,
            suspenseState,
            renderLanes2,
            null
          );
          suspenseInstance.flags |= 2;
          nextProps.return = workInProgress2;
          suspenseInstance.return = workInProgress2;
          nextProps.sibling = suspenseInstance;
          workInProgress2.child = nextProps;
          reconcileChildFibers(workInProgress2, current.child, null, renderLanes2);
          nextProps = workInProgress2.child;
          nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes2);
          nextProps.childLanes = getRemainingWorkInPrimaryTree(
            current,
            didPrimaryChildrenDefer,
            renderLanes2
          );
          workInProgress2.memoizedState = SUSPENDED_MARKER;
          return bailoutOffscreenComponent(null, nextProps);
        }
        pushPrimaryTreeSuspenseHandler(workInProgress2);
        if (isSuspenseInstanceFallback(suspenseInstance)) {
          didPrimaryChildrenDefer = suspenseInstance.nextSibling && suspenseInstance.nextSibling.dataset;
          if (didPrimaryChildrenDefer) var digest = didPrimaryChildrenDefer.dgst;
          didPrimaryChildrenDefer = digest;
          "" !== didPrimaryChildrenDefer && (nextProps = Error(formatProdErrorMessage(419)), nextProps.stack = "", nextProps.digest = didPrimaryChildrenDefer, queueHydrationError({ value: nextProps, source: null, stack: null }));
          return retrySuspenseComponentWithoutHydrating(
            current,
            workInProgress2,
            renderLanes2
          );
        }
        didReceiveUpdate || propagateParentContextChanges(current, workInProgress2, renderLanes2, false);
        didPrimaryChildrenDefer = 0 !== (renderLanes2 & current.childLanes);
        if (didReceiveUpdate || didPrimaryChildrenDefer) {
          if (null !== currentTreeHiddenStackCursor.current)
            return retrySuspenseComponentWithoutHydrating(
              current,
              workInProgress2,
              renderLanes2
            );
          didPrimaryChildrenDefer = workInProgressRoot;
          if (null !== didPrimaryChildrenDefer && (nextProps = getBumpedLaneForHydration(
            didPrimaryChildrenDefer,
            renderLanes2
          ), 0 !== nextProps && nextProps !== suspenseState.retryLane))
            throw suspenseState.retryLane = nextProps, enqueueConcurrentRenderForLane(current, nextProps), scheduleUpdateOnFiber(didPrimaryChildrenDefer, current, nextProps), SelectiveHydrationException;
          isSuspenseInstancePending(suspenseInstance) || renderDidSuspendDelayIfPossible();
          return retrySuspenseComponentWithoutHydrating(
            current,
            workInProgress2,
            renderLanes2
          );
        }
        if (isSuspenseInstancePending(suspenseInstance))
          return workInProgress2.flags |= 192, workInProgress2.child = current.child, null;
        current = suspenseState.treeContext;
        nextHydratableInstance = getNextHydratable(suspenseInstance.nextSibling);
        hydrationParentFiber = workInProgress2;
        isHydrating = true;
        hydrationErrors = null;
        rootOrSingletonContext = false;
        null !== current && restoreSuspendedTreeContext(workInProgress2, current);
        workInProgress2 = mountSuspensePrimaryChildren(
          workInProgress2,
          nextProps.children
        );
        workInProgress2.flags |= 134221824;
        return workInProgress2;
      }
      function scheduleSuspenseWorkOnFiber(fiber, renderLanes2, propagationRoot) {
        fiber.lanes |= renderLanes2;
        var alternate = fiber.alternate;
        null !== alternate && (alternate.lanes |= renderLanes2);
        scheduleContextWorkOnParentPath(fiber.return, renderLanes2, propagationRoot);
      }
      function findLastContentRow(firstChild) {
        for (var lastContentRow = null; null !== firstChild; ) {
          var currentRow = firstChild.alternate;
          null !== currentRow && null === findFirstSuspended(currentRow) && (lastContentRow = firstChild);
          firstChild = firstChild.sibling;
        }
        return lastContentRow;
      }
      function initSuspenseListRenderState(workInProgress2, isBackwards, tail, lastContentRow, tailMode, treeForkCount2) {
        var renderState = workInProgress2.memoizedState;
        null === renderState ? workInProgress2.memoizedState = {
          isBackwards,
          rendering: null,
          renderingStartTime: 0,
          last: lastContentRow,
          tail,
          tailMode,
          treeForkCount: treeForkCount2
        } : (renderState.isBackwards = isBackwards, renderState.rendering = null, renderState.renderingStartTime = 0, renderState.last = lastContentRow, renderState.tail = tail, renderState.tailMode = tailMode, renderState.treeForkCount = treeForkCount2);
      }
      function reverseChildren(fiber) {
        var row = fiber.child;
        for (fiber.child = null; null !== row; ) {
          var nextRow = row.sibling;
          row.sibling = fiber.child;
          fiber.child = row;
          row = nextRow;
        }
      }
      function updateSuspenseListComponent(current, workInProgress2, renderLanes2) {
        var nextProps = workInProgress2.pendingProps, revealOrder = nextProps.revealOrder, tailMode = nextProps.tail;
        nextProps = nextProps.children;
        var suspenseContext = suspenseStackCursor.current;
        if (workInProgress2.flags & 128)
          return pushSuspenseListContext(workInProgress2, suspenseContext), null;
        var shouldForceFallback = 0 !== (suspenseContext & 2);
        shouldForceFallback ? (suspenseContext = suspenseContext & 1 | 2, workInProgress2.flags |= 128) : suspenseContext &= 1;
        pushSuspenseListContext(workInProgress2, suspenseContext);
        "backwards" === revealOrder && null !== current ? (reverseChildren(current), reconcileChildren(current, workInProgress2, nextProps, renderLanes2), reverseChildren(current)) : reconcileChildren(current, workInProgress2, nextProps, renderLanes2);
        nextProps = isHydrating ? treeForkCount : 0;
        if (!shouldForceFallback && null !== current && 0 !== (current.flags & 128))
          a: for (current = workInProgress2.child; null !== current; ) {
            if (13 === current.tag)
              null !== current.memoizedState && scheduleSuspenseWorkOnFiber(current, renderLanes2, workInProgress2);
            else if (19 === current.tag)
              scheduleSuspenseWorkOnFiber(current, renderLanes2, workInProgress2);
            else if (null !== current.child) {
              current.child.return = current;
              current = current.child;
              continue;
            }
            if (current === workInProgress2) break a;
            for (; null === current.sibling; ) {
              if (null === current.return || current.return === workInProgress2)
                break a;
              current = current.return;
            }
            current.sibling.return = current.return;
            current = current.sibling;
          }
        switch (revealOrder) {
          case "backwards":
            renderLanes2 = findLastContentRow(workInProgress2.child);
            null === renderLanes2 ? (revealOrder = workInProgress2.child, workInProgress2.child = null) : (revealOrder = renderLanes2.sibling, renderLanes2.sibling = null, reverseChildren(workInProgress2));
            initSuspenseListRenderState(
              workInProgress2,
              true,
              revealOrder,
              null,
              tailMode,
              nextProps
            );
            break;
          case "unstable_legacy-backwards":
            renderLanes2 = null;
            revealOrder = workInProgress2.child;
            for (workInProgress2.child = null; null !== revealOrder; ) {
              current = revealOrder.alternate;
              if (null !== current && null === findFirstSuspended(current)) {
                workInProgress2.child = revealOrder;
                break;
              }
              current = revealOrder.sibling;
              revealOrder.sibling = renderLanes2;
              renderLanes2 = revealOrder;
              revealOrder = current;
            }
            initSuspenseListRenderState(
              workInProgress2,
              true,
              renderLanes2,
              null,
              tailMode,
              nextProps
            );
            break;
          case "together":
            initSuspenseListRenderState(
              workInProgress2,
              false,
              null,
              null,
              void 0,
              nextProps
            );
            break;
          case "independent":
            workInProgress2.memoizedState = null;
            break;
          default:
            renderLanes2 = findLastContentRow(workInProgress2.child), null === renderLanes2 ? (revealOrder = workInProgress2.child, workInProgress2.child = null) : (revealOrder = renderLanes2.sibling, renderLanes2.sibling = null), initSuspenseListRenderState(
              workInProgress2,
              false,
              revealOrder,
              renderLanes2,
              tailMode,
              nextProps
            );
        }
        return workInProgress2.child;
      }
      function updateContextProvider(current, workInProgress2, renderLanes2) {
        var newProps = workInProgress2.pendingProps;
        pushProvider(workInProgress2, workInProgress2.type, newProps.value);
        reconcileChildren(current, workInProgress2, newProps.children, renderLanes2);
        return workInProgress2.child;
      }
      function bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2) {
        null !== current && (workInProgress2.dependencies = current.dependencies);
        workInProgressRootSkippedLanes |= workInProgress2.lanes;
        if (0 === (renderLanes2 & workInProgress2.childLanes))
          if (null !== current) {
            if (propagateParentContextChanges(
              current,
              workInProgress2,
              renderLanes2,
              false
            ), 0 === (renderLanes2 & workInProgress2.childLanes))
              return null;
          } else return null;
        if (null !== current && workInProgress2.child !== current.child)
          throw Error(formatProdErrorMessage(153));
        if (null !== workInProgress2.child) {
          current = workInProgress2.child;
          renderLanes2 = createWorkInProgress(current, current.pendingProps);
          workInProgress2.child = renderLanes2;
          for (renderLanes2.return = workInProgress2; null !== current.sibling; )
            current = current.sibling, renderLanes2 = renderLanes2.sibling = createWorkInProgress(current, current.pendingProps), renderLanes2.return = workInProgress2;
          renderLanes2.sibling = null;
        }
        return workInProgress2.child;
      }
      function checkScheduledUpdateOrContext(current, renderLanes2) {
        if (0 !== (current.lanes & renderLanes2)) return true;
        current = current.dependencies;
        return null !== current && checkIfContextChanged(current) ? true : false;
      }
      function attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress2, renderLanes2) {
        switch (workInProgress2.tag) {
          case 3:
            pushHostContainer(workInProgress2, workInProgress2.stateNode.containerInfo);
            pushProvider(workInProgress2, CacheContext, current.memoizedState.cache);
            resetHydrationState();
            break;
          case 27:
          case 5:
            pushHostContext(workInProgress2);
            break;
          case 4:
            pushHostContainer(workInProgress2, workInProgress2.stateNode.containerInfo);
            break;
          case 10:
            pushProvider(
              workInProgress2,
              workInProgress2.type,
              workInProgress2.memoizedProps.value
            );
            break;
          case 31:
            if (null !== workInProgress2.memoizedState)
              return workInProgress2.flags |= 128, pushDehydratedActivitySuspenseHandler(workInProgress2), null;
            break;
          case 13:
            var state$108 = workInProgress2.memoizedState;
            if (null !== state$108) {
              if (null !== state$108.dehydrated)
                return pushPrimaryTreeSuspenseHandler(workInProgress2), workInProgress2.flags |= 128, null;
              state$108 = propagateParentContextChanges(
                current,
                workInProgress2,
                renderLanes2,
                false
              );
              var primaryChildLanes = workInProgress2.child.childLanes;
              if (state$108 || 0 !== (renderLanes2 & primaryChildLanes))
                return updateSuspenseComponent(current, workInProgress2, renderLanes2);
              pushPrimaryTreeSuspenseHandler(workInProgress2);
              current = bailoutOnAlreadyFinishedWork(
                current,
                workInProgress2,
                renderLanes2
              );
              return null !== current ? current.sibling : null;
            }
            pushPrimaryTreeSuspenseHandler(workInProgress2);
            break;
          case 19:
            if (workInProgress2.flags & 128)
              return updateSuspenseListComponent(
                current,
                workInProgress2,
                renderLanes2
              );
            primaryChildLanes = 0 !== (current.flags & 128);
            state$108 = 0 !== (renderLanes2 & workInProgress2.childLanes);
            state$108 || (propagateParentContextChanges(
              current,
              workInProgress2,
              renderLanes2,
              false
            ), state$108 = 0 !== (renderLanes2 & workInProgress2.childLanes));
            if (primaryChildLanes) {
              if (state$108)
                return updateSuspenseListComponent(
                  current,
                  workInProgress2,
                  renderLanes2
                );
              workInProgress2.flags |= 128;
            }
            primaryChildLanes = workInProgress2.memoizedState;
            null !== primaryChildLanes && (primaryChildLanes.rendering = null, primaryChildLanes.tail = null, primaryChildLanes.lastEffect = null);
            pushSuspenseListContext(workInProgress2, suspenseStackCursor.current);
            if (state$108) break;
            else return null;
          case 22:
            return workInProgress2.lanes = 0, updateOffscreenComponent(
              current,
              workInProgress2,
              renderLanes2,
              workInProgress2.pendingProps
            );
          case 24:
            pushProvider(workInProgress2, CacheContext, current.memoizedState.cache);
        }
        return bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
      }
      function beginWork(current, workInProgress2, renderLanes2) {
        if (null !== current)
          if (current.memoizedProps !== workInProgress2.pendingProps)
            didReceiveUpdate = true;
          else {
            if (!checkScheduledUpdateOrContext(current, renderLanes2) && 0 === (workInProgress2.flags & 128))
              return didReceiveUpdate = false, attemptEarlyBailoutIfNoScheduledUpdate(
                current,
                workInProgress2,
                renderLanes2
              );
            didReceiveUpdate = 0 !== (current.flags & 131072) ? true : false;
          }
        else
          didReceiveUpdate = false, isHydrating && 0 !== (workInProgress2.flags & 1048576) && pushTreeId(workInProgress2, treeForkCount, workInProgress2.index);
        workInProgress2.lanes = 0;
        switch (workInProgress2.tag) {
          case 16:
            a: {
              var props = workInProgress2.pendingProps;
              current = resolveLazy(workInProgress2.elementType);
              workInProgress2.type = current;
              if ("function" === typeof current)
                shouldConstruct(current) ? (props = resolveClassComponentProps(current, props), workInProgress2.tag = 1, workInProgress2 = updateClassComponent(
                  null,
                  workInProgress2,
                  current,
                  props,
                  renderLanes2
                )) : (workInProgress2.tag = 0, workInProgress2 = updateFunctionComponent(
                  null,
                  workInProgress2,
                  current,
                  props,
                  renderLanes2
                ));
              else {
                if (void 0 !== current && null !== current) {
                  var $$typeof = current.$$typeof;
                  if ($$typeof === REACT_FORWARD_REF_TYPE) {
                    workInProgress2.tag = 11;
                    workInProgress2 = updateForwardRef(
                      null,
                      workInProgress2,
                      current,
                      props,
                      renderLanes2
                    );
                    break a;
                  } else if ($$typeof === REACT_MEMO_TYPE) {
                    workInProgress2.tag = 14;
                    workInProgress2 = updateMemoComponent(
                      null,
                      workInProgress2,
                      current,
                      props,
                      renderLanes2
                    );
                    break a;
                  } else if ($$typeof === REACT_CONTEXT_TYPE) {
                    workInProgress2.tag = 10;
                    workInProgress2.type = current;
                    workInProgress2 = updateContextProvider(
                      null,
                      workInProgress2,
                      renderLanes2
                    );
                    break a;
                  }
                }
                workInProgress2 = getComponentNameFromType(current) || current;
                throw Error(formatProdErrorMessage(306, workInProgress2, ""));
              }
            }
            return workInProgress2;
          case 0:
            return updateFunctionComponent(
              current,
              workInProgress2,
              workInProgress2.type,
              workInProgress2.pendingProps,
              renderLanes2
            );
          case 1:
            return props = workInProgress2.type, $$typeof = resolveClassComponentProps(
              props,
              workInProgress2.pendingProps
            ), updateClassComponent(
              current,
              workInProgress2,
              props,
              $$typeof,
              renderLanes2
            );
          case 3:
            a: {
              pushHostContainer(
                workInProgress2,
                workInProgress2.stateNode.containerInfo
              );
              if (null === current) throw Error(formatProdErrorMessage(387));
              props = workInProgress2.pendingProps;
              var prevState = workInProgress2.memoizedState;
              $$typeof = prevState.element;
              cloneUpdateQueue(current, workInProgress2);
              processUpdateQueue(workInProgress2, props, null, renderLanes2);
              var nextState = workInProgress2.memoizedState;
              props = nextState.cache;
              pushProvider(workInProgress2, CacheContext, props);
              props !== prevState.cache && propagateContextChanges(
                workInProgress2,
                [CacheContext],
                renderLanes2,
                true
              );
              suspendIfUpdateReadFromEntangledAsyncAction();
              props = nextState.element;
              if (prevState.isDehydrated)
                if (prevState = {
                  element: props,
                  isDehydrated: false,
                  cache: nextState.cache
                }, workInProgress2.updateQueue.baseState = prevState, workInProgress2.memoizedState = prevState, workInProgress2.flags & 256) {
                  workInProgress2 = mountHostRootWithoutHydrating(
                    current,
                    workInProgress2,
                    props,
                    renderLanes2
                  );
                  break a;
                } else if (props !== $$typeof) {
                  $$typeof = createCapturedValueAtFiber(
                    Error(formatProdErrorMessage(424)),
                    workInProgress2
                  );
                  queueHydrationError($$typeof);
                  workInProgress2 = mountHostRootWithoutHydrating(
                    current,
                    workInProgress2,
                    props,
                    renderLanes2
                  );
                  break a;
                } else {
                  current = workInProgress2.stateNode.containerInfo;
                  switch (current.nodeType) {
                    case 9:
                      current = current.body;
                      break;
                    default:
                      current = "HTML" === current.nodeName ? current.ownerDocument.body : current;
                  }
                  nextHydratableInstance = getNextHydratable(current.firstChild);
                  hydrationParentFiber = workInProgress2;
                  isHydrating = true;
                  hydrationErrors = null;
                  rootOrSingletonContext = true;
                  renderLanes2 = mountChildFibers(
                    workInProgress2,
                    null,
                    props,
                    renderLanes2
                  );
                  for (workInProgress2.child = renderLanes2; renderLanes2; )
                    renderLanes2.flags = renderLanes2.flags & -3 | 134221824, renderLanes2 = renderLanes2.sibling;
                }
              else {
                resetHydrationState();
                if (props === $$typeof) {
                  workInProgress2 = bailoutOnAlreadyFinishedWork(
                    current,
                    workInProgress2,
                    renderLanes2
                  );
                  break a;
                }
                reconcileChildren(current, workInProgress2, props, renderLanes2);
              }
              workInProgress2 = workInProgress2.child;
            }
            return workInProgress2;
          case 26:
            return markRef(current, workInProgress2), null === current ? (renderLanes2 = getResource(
              workInProgress2.type,
              null,
              workInProgress2.pendingProps,
              null
            )) ? workInProgress2.memoizedState = renderLanes2 : isHydrating || (workInProgress2.stateNode = createHoistableInstance(
              workInProgress2.type,
              workInProgress2.pendingProps,
              rootInstanceStackCursor.current,
              workInProgress2
            )) : workInProgress2.memoizedState = getResource(
              workInProgress2.type,
              current.memoizedProps,
              workInProgress2.pendingProps,
              current.memoizedState
            ), null;
          case 27:
            return pushHostContext(workInProgress2), null === current && isHydrating && (props = workInProgress2.stateNode = resolveSingletonInstance(
              workInProgress2.type,
              workInProgress2.pendingProps,
              rootInstanceStackCursor.current
            ), hydrationParentFiber = workInProgress2, rootOrSingletonContext = true, $$typeof = nextHydratableInstance, isSingletonScope(workInProgress2.type) ? (previousHydratableOnEnteringScopedSingleton = $$typeof, nextHydratableInstance = getNextHydratable(props.firstChild)) : nextHydratableInstance = $$typeof), reconcileChildren(
              current,
              workInProgress2,
              workInProgress2.pendingProps.children,
              renderLanes2
            ), markRef(current, workInProgress2), null === current && (workInProgress2.flags |= 4194304), workInProgress2.child;
          case 5:
            if (null === current && isHydrating) {
              if ($$typeof = props = nextHydratableInstance)
                props = canHydrateInstance(
                  props,
                  workInProgress2.type,
                  workInProgress2.pendingProps,
                  rootOrSingletonContext
                ), null !== props ? (workInProgress2.stateNode = props, hydrationParentFiber = workInProgress2, nextHydratableInstance = getNextHydratable(props.firstChild), rootOrSingletonContext = false, $$typeof = true) : $$typeof = false;
              $$typeof || throwOnHydrationMismatch(workInProgress2);
            }
            pushHostContext(workInProgress2);
            $$typeof = workInProgress2.type;
            prevState = workInProgress2.pendingProps;
            nextState = null !== current ? current.memoizedProps : null;
            props = prevState.children;
            shouldSetTextContent($$typeof, prevState) ? props = null : null !== nextState && shouldSetTextContent($$typeof, nextState) && (workInProgress2.flags |= 32);
            null !== workInProgress2.memoizedState && ($$typeof = renderWithHooks(
              current,
              workInProgress2,
              TransitionAwareHostComponent,
              null,
              null,
              renderLanes2
            ), HostTransitionContext._currentValue = $$typeof);
            markRef(current, workInProgress2);
            reconcileChildren(current, workInProgress2, props, renderLanes2);
            return workInProgress2.child;
          case 6:
            if (null === current && isHydrating) {
              if (current = renderLanes2 = nextHydratableInstance)
                renderLanes2 = canHydrateTextInstance(
                  renderLanes2,
                  workInProgress2.pendingProps,
                  rootOrSingletonContext
                ), null !== renderLanes2 ? (workInProgress2.stateNode = renderLanes2, hydrationParentFiber = workInProgress2, nextHydratableInstance = null, current = true) : current = false;
              current || throwOnHydrationMismatch(workInProgress2);
            }
            return null;
          case 13:
            return updateSuspenseComponent(current, workInProgress2, renderLanes2);
          case 4:
            return pushHostContainer(
              workInProgress2,
              workInProgress2.stateNode.containerInfo
            ), props = workInProgress2.pendingProps, null === current ? workInProgress2.child = reconcileChildFibers(
              workInProgress2,
              null,
              props,
              renderLanes2
            ) : reconcileChildren(current, workInProgress2, props, renderLanes2), workInProgress2.child;
          case 11:
            return updateForwardRef(
              current,
              workInProgress2,
              workInProgress2.type,
              workInProgress2.pendingProps,
              renderLanes2
            );
          case 7:
            return props = workInProgress2.pendingProps, markRef(current, workInProgress2), reconcileChildren(current, workInProgress2, props, renderLanes2), workInProgress2.child;
          case 8:
            return reconcileChildren(
              current,
              workInProgress2,
              workInProgress2.pendingProps.children,
              renderLanes2
            ), workInProgress2.child;
          case 12:
            return reconcileChildren(
              current,
              workInProgress2,
              workInProgress2.pendingProps.children,
              renderLanes2
            ), workInProgress2.child;
          case 10:
            return updateContextProvider(current, workInProgress2, renderLanes2);
          case 9:
            return $$typeof = workInProgress2.type._context, props = workInProgress2.pendingProps.children, prepareToReadContext(workInProgress2), $$typeof = readContext($$typeof), props = props($$typeof), workInProgress2.flags |= 1, reconcileChildren(current, workInProgress2, props, renderLanes2), workInProgress2.child;
          case 14:
            return updateMemoComponent(
              current,
              workInProgress2,
              workInProgress2.type,
              workInProgress2.pendingProps,
              renderLanes2
            );
          case 15:
            return updateSimpleMemoComponent(
              current,
              workInProgress2,
              workInProgress2.type,
              workInProgress2.pendingProps,
              renderLanes2
            );
          case 19:
            return updateSuspenseListComponent(current, workInProgress2, renderLanes2);
          case 31:
            return updateActivityComponent(current, workInProgress2, renderLanes2);
          case 22:
            return updateOffscreenComponent(
              current,
              workInProgress2,
              renderLanes2,
              workInProgress2.pendingProps
            );
          case 24:
            return prepareToReadContext(workInProgress2), props = readContext(CacheContext), null === current ? ($$typeof = peekCacheFromPool(), null === $$typeof && ($$typeof = workInProgressRoot, prevState = createCache(), $$typeof.pooledCache = prevState, prevState.refCount++, null !== prevState && ($$typeof.pooledCacheLanes |= renderLanes2), $$typeof = prevState), workInProgress2.memoizedState = { parent: props, cache: $$typeof }, initializeUpdateQueue(workInProgress2), pushProvider(workInProgress2, CacheContext, $$typeof)) : (0 !== (current.lanes & renderLanes2) && (cloneUpdateQueue(current, workInProgress2), processUpdateQueue(workInProgress2, null, null, renderLanes2), suspendIfUpdateReadFromEntangledAsyncAction()), $$typeof = current.memoizedState, prevState = workInProgress2.memoizedState, $$typeof.parent !== props ? ($$typeof = { parent: props, cache: props }, workInProgress2.memoizedState = $$typeof, 0 === workInProgress2.lanes && (workInProgress2.memoizedState = workInProgress2.updateQueue.baseState = $$typeof), pushProvider(workInProgress2, CacheContext, props)) : (props = prevState.cache, pushProvider(workInProgress2, CacheContext, props), props !== $$typeof.cache && propagateContextChanges(
              workInProgress2,
              [CacheContext],
              renderLanes2,
              true
            ))), reconcileChildren(
              current,
              workInProgress2,
              workInProgress2.pendingProps.children,
              renderLanes2
            ), workInProgress2.child;
          case 30:
            return null === workInProgress2.stateNode && (workInProgress2.stateNode = {
              autoName: null,
              paired: null,
              clones: null,
              ref: null
            }), props = workInProgress2.pendingProps, null != props.name && "auto" !== props.name ? workInProgress2.flags |= null === current ? 18882560 : 18874368 : isHydrating && pushMaterializedTreeId(workInProgress2), null !== current && current.memoizedProps.name !== props.name ? workInProgress2.flags |= 4194816 : markRef(current, workInProgress2), reconcileChildren(current, workInProgress2, props.children, renderLanes2), workInProgress2.child;
          case 29:
            throw workInProgress2.pendingProps;
        }
        throw Error(formatProdErrorMessage(156, workInProgress2.tag));
      }
      function markUpdate(workInProgress2) {
        workInProgress2.flags |= 4;
      }
      function preloadInstanceAndSuspendIfNeeded(workInProgress2, type, oldProps, newProps, renderLanes2) {
        var JSCompiler_temp;
        if (JSCompiler_temp = 0 !== (workInProgress2.mode & 32))
          JSCompiler_temp = null === oldProps ? maySuspendCommit(type, newProps) : maySuspendCommit(type, newProps) && (newProps.src !== oldProps.src || newProps.srcSet !== oldProps.srcSet);
        if (JSCompiler_temp) {
          if (workInProgress2.flags |= 16777216, (renderLanes2 & 335544128) === renderLanes2)
            if (workInProgress2.stateNode.complete) workInProgress2.flags |= 8192;
            else if (shouldRemainOnPreviousScreen()) workInProgress2.flags |= 8192;
            else
              throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
        } else workInProgress2.flags &= -16777217;
      }
      function preloadResourceAndSuspendIfNeeded(workInProgress2, resource) {
        if ("stylesheet" !== resource.type || 0 !== (resource.state.loading & 4))
          workInProgress2.flags &= -16777217;
        else if (workInProgress2.flags |= 16777216, !preloadResource(resource))
          if (shouldRemainOnPreviousScreen()) workInProgress2.flags |= 8192;
          else
            throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
      }
      function scheduleRetryEffect(workInProgress2, retryQueue) {
        null !== retryQueue && (workInProgress2.flags |= 4);
        workInProgress2.flags & 16384 && (retryQueue = 22 !== workInProgress2.tag ? claimNextRetryLane() : 536870912, workInProgress2.lanes |= retryQueue, workInProgressSuspendedRetryLanes |= retryQueue);
      }
      function cutOffTailIfNeeded(renderState, hasRenderedATailFallback) {
        if (!isHydrating)
          switch (renderState.tailMode) {
            case "visible":
              break;
            case "collapsed":
              for (var tailNode = renderState.tail, lastTailNode = null; null !== tailNode; )
                null !== tailNode.alternate && (lastTailNode = tailNode), tailNode = tailNode.sibling;
              null === lastTailNode ? hasRenderedATailFallback || null === renderState.tail ? renderState.tail = null : renderState.tail.sibling = null : lastTailNode.sibling = null;
              break;
            default:
              hasRenderedATailFallback = renderState.tail;
              for (tailNode = null; null !== hasRenderedATailFallback; )
                null !== hasRenderedATailFallback.alternate && (tailNode = hasRenderedATailFallback), hasRenderedATailFallback = hasRenderedATailFallback.sibling;
              null === tailNode ? renderState.tail = null : tailNode.sibling = null;
          }
      }
      function bubbleProperties(completedWork) {
        var didBailout = null !== completedWork.alternate && completedWork.alternate.child === completedWork.child, newChildLanes = 0, subtreeFlags = 0;
        if (didBailout)
          for (var child$113 = completedWork.child; null !== child$113; )
            newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags & 1206910976, subtreeFlags |= child$113.flags & 1206910976, child$113.return = completedWork, child$113 = child$113.sibling;
        else
          for (child$113 = completedWork.child; null !== child$113; )
            newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags, subtreeFlags |= child$113.flags, child$113.return = completedWork, child$113 = child$113.sibling;
        completedWork.subtreeFlags |= subtreeFlags;
        completedWork.childLanes = newChildLanes;
        return didBailout;
      }
      function completeWork(current, workInProgress2, renderLanes2) {
        var newProps = workInProgress2.pendingProps;
        popTreeContext(workInProgress2);
        switch (workInProgress2.tag) {
          case 16:
          case 15:
          case 0:
          case 11:
          case 7:
          case 8:
          case 12:
          case 9:
          case 14:
            return bubbleProperties(workInProgress2), null;
          case 1:
            return bubbleProperties(workInProgress2), null;
          case 3:
            renderLanes2 = workInProgress2.stateNode;
            newProps = null;
            null !== current && (newProps = current.memoizedState.cache);
            workInProgress2.memoizedState.cache !== newProps && (workInProgress2.flags |= 2048);
            popProvider(CacheContext);
            popHostContainer();
            renderLanes2.pendingContext && (renderLanes2.context = renderLanes2.pendingContext, renderLanes2.pendingContext = null);
            if (null === current || null === current.child)
              popHydrationState(workInProgress2) ? markUpdate(workInProgress2) : null === current || current.memoizedState.isDehydrated && 0 === (workInProgress2.flags & 256) || (workInProgress2.flags |= 1024, upgradeHydrationErrorsToRecoverable());
            bubbleProperties(workInProgress2);
            return null;
          case 26:
            var type = workInProgress2.type, nextResource = workInProgress2.memoizedState;
            null === current ? (markUpdate(workInProgress2), null !== nextResource ? (bubbleProperties(workInProgress2), preloadResourceAndSuspendIfNeeded(workInProgress2, nextResource)) : (bubbleProperties(workInProgress2), preloadInstanceAndSuspendIfNeeded(
              workInProgress2,
              type,
              null,
              newProps,
              renderLanes2
            ))) : nextResource ? nextResource !== current.memoizedState ? (markUpdate(workInProgress2), bubbleProperties(workInProgress2), preloadResourceAndSuspendIfNeeded(workInProgress2, nextResource)) : (bubbleProperties(workInProgress2), workInProgress2.flags &= -16777217) : (current = current.memoizedProps, current !== newProps && markUpdate(workInProgress2), bubbleProperties(workInProgress2), preloadInstanceAndSuspendIfNeeded(
              workInProgress2,
              type,
              current,
              newProps,
              renderLanes2
            ));
            return null;
          case 27:
            popHostContext(workInProgress2);
            renderLanes2 = rootInstanceStackCursor.current;
            type = workInProgress2.type;
            if (null !== current && null != workInProgress2.stateNode)
              current.memoizedProps !== newProps && markUpdate(workInProgress2);
            else {
              if (!newProps) {
                if (null === workInProgress2.stateNode)
                  throw Error(formatProdErrorMessage(166));
                bubbleProperties(workInProgress2);
                workInProgress2.subtreeFlags &= -33554433;
                return null;
              }
              current = contextStackCursor.current;
              popHydrationState(workInProgress2) ? prepareToHydrateHostInstance(workInProgress2, current) : (current = resolveSingletonInstance(type, newProps, renderLanes2), workInProgress2.stateNode = current, markUpdate(workInProgress2));
            }
            bubbleProperties(workInProgress2);
            workInProgress2.subtreeFlags &= -33554433;
            return null;
          case 5:
            popHostContext(workInProgress2);
            type = workInProgress2.type;
            if (null !== current && null != workInProgress2.stateNode)
              current.memoizedProps !== newProps && markUpdate(workInProgress2);
            else {
              if (!newProps) {
                if (null === workInProgress2.stateNode)
                  throw Error(formatProdErrorMessage(166));
                bubbleProperties(workInProgress2);
                workInProgress2.subtreeFlags &= -33554433;
                return null;
              }
              nextResource = contextStackCursor.current;
              if (popHydrationState(workInProgress2))
                prepareToHydrateHostInstance(workInProgress2, nextResource);
              else {
                var ownerDocument = getOwnerDocumentFromRootContainer(
                  rootInstanceStackCursor.current
                );
                switch (nextResource) {
                  case 1:
                    nextResource = ownerDocument.createElementNS(
                      "http://www.w3.org/2000/svg",
                      type
                    );
                    break;
                  case 2:
                    nextResource = ownerDocument.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      type
                    );
                    break;
                  default:
                    switch (type) {
                      case "svg":
                        nextResource = ownerDocument.createElementNS(
                          "http://www.w3.org/2000/svg",
                          type
                        );
                        break;
                      case "math":
                        nextResource = ownerDocument.createElementNS(
                          "http://www.w3.org/1998/Math/MathML",
                          type
                        );
                        break;
                      case "script":
                        nextResource = ownerDocument.createElement("div");
                        nextResource.innerHTML = "<script><\/script>";
                        nextResource = nextResource.removeChild(
                          nextResource.firstChild
                        );
                        break;
                      case "select":
                        nextResource = "string" === typeof newProps.is ? ownerDocument.createElement("select", {
                          is: newProps.is
                        }) : ownerDocument.createElement("select");
                        newProps.multiple ? nextResource.multiple = true : newProps.size && (nextResource.size = newProps.size);
                        break;
                      default:
                        nextResource = "string" === typeof newProps.is ? ownerDocument.createElement(type, { is: newProps.is }) : ownerDocument.createElement(type);
                    }
                }
                nextResource[internalInstanceKey] = workInProgress2;
                nextResource[internalPropsKey] = newProps;
                a: for (ownerDocument = workInProgress2.child; null !== ownerDocument; ) {
                  if (5 === ownerDocument.tag || 6 === ownerDocument.tag)
                    nextResource.appendChild(ownerDocument.stateNode);
                  else if (4 !== ownerDocument.tag && 27 !== ownerDocument.tag && null !== ownerDocument.child) {
                    ownerDocument.child.return = ownerDocument;
                    ownerDocument = ownerDocument.child;
                    continue;
                  }
                  if (ownerDocument === workInProgress2) break a;
                  for (; null === ownerDocument.sibling; ) {
                    if (null === ownerDocument.return || ownerDocument.return === workInProgress2)
                      break a;
                    ownerDocument = ownerDocument.return;
                  }
                  ownerDocument.sibling.return = ownerDocument.return;
                  ownerDocument = ownerDocument.sibling;
                }
                workInProgress2.stateNode = nextResource;
                a: switch (setInitialProperties(nextResource, type, newProps), type) {
                  case "button":
                  case "input":
                  case "select":
                  case "textarea":
                    newProps = !!newProps.autoFocus;
                    break a;
                  case "img":
                    newProps = true;
                    break a;
                  default:
                    newProps = false;
                }
                newProps && markUpdate(workInProgress2);
              }
            }
            bubbleProperties(workInProgress2);
            workInProgress2.subtreeFlags &= -33554433;
            preloadInstanceAndSuspendIfNeeded(
              workInProgress2,
              workInProgress2.type,
              null === current ? null : current.memoizedProps,
              workInProgress2.pendingProps,
              renderLanes2
            );
            return null;
          case 6:
            if (current && null != workInProgress2.stateNode)
              current.memoizedProps !== newProps && markUpdate(workInProgress2);
            else {
              if ("string" !== typeof newProps && null === workInProgress2.stateNode)
                throw Error(formatProdErrorMessage(166));
              current = rootInstanceStackCursor.current;
              if (popHydrationState(workInProgress2)) {
                current = workInProgress2.stateNode;
                renderLanes2 = workInProgress2.memoizedProps;
                newProps = null;
                type = hydrationParentFiber;
                if (null !== type)
                  switch (type.tag) {
                    case 27:
                    case 5:
                      newProps = type.memoizedProps;
                  }
                current[internalInstanceKey] = workInProgress2;
                current = current.nodeValue === renderLanes2 || null !== newProps && true === newProps.suppressHydrationWarning || checkForUnmatchedText(current.nodeValue, renderLanes2) ? true : false;
                current || throwOnHydrationMismatch(workInProgress2, true);
              } else
                current = getOwnerDocumentFromRootContainer(current).createTextNode(
                  newProps
                ), current[internalInstanceKey] = workInProgress2, workInProgress2.stateNode = current;
            }
            bubbleProperties(workInProgress2);
            return null;
          case 31:
            renderLanes2 = workInProgress2.memoizedState;
            if (null === current || null !== current.memoizedState) {
              newProps = popHydrationState(workInProgress2);
              if (null !== renderLanes2) {
                if (null === current) {
                  if (!newProps) throw Error(formatProdErrorMessage(318));
                  current = workInProgress2.memoizedState;
                  current = null !== current ? current.dehydrated : null;
                  if (!current) throw Error(formatProdErrorMessage(557));
                  current[internalInstanceKey] = workInProgress2;
                } else
                  resetHydrationState(), 0 === (workInProgress2.flags & 128) && (workInProgress2.memoizedState = null), workInProgress2.flags |= 4;
                bubbleProperties(workInProgress2);
                current = false;
              } else
                renderLanes2 = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = renderLanes2), current = true;
              if (!current) {
                if (workInProgress2.flags & 256)
                  return popSuspenseHandler(workInProgress2), workInProgress2;
                popSuspenseHandler(workInProgress2);
                return null;
              }
              if (0 !== (workInProgress2.flags & 128))
                throw Error(formatProdErrorMessage(558));
            }
            bubbleProperties(workInProgress2);
            return null;
          case 13:
            newProps = workInProgress2.memoizedState;
            if (null === current || null !== current.memoizedState && null !== current.memoizedState.dehydrated) {
              type = popHydrationState(workInProgress2);
              if (null !== newProps && null !== newProps.dehydrated) {
                if (null === current) {
                  if (!type) throw Error(formatProdErrorMessage(318));
                  type = workInProgress2.memoizedState;
                  type = null !== type ? type.dehydrated : null;
                  if (!type) throw Error(formatProdErrorMessage(317));
                  type[internalInstanceKey] = workInProgress2;
                } else
                  resetHydrationState(), 0 === (workInProgress2.flags & 128) && (workInProgress2.memoizedState = null), workInProgress2.flags |= 4;
                bubbleProperties(workInProgress2);
                type = false;
              } else
                type = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = type), type = true;
              if (!type) {
                if (workInProgress2.flags & 256)
                  return popSuspenseHandler(workInProgress2), workInProgress2;
                popSuspenseHandler(workInProgress2);
                return null;
              }
            }
            popSuspenseHandler(workInProgress2);
            if (0 !== (workInProgress2.flags & 128))
              return workInProgress2.lanes = renderLanes2, workInProgress2;
            renderLanes2 = null !== newProps;
            current = null !== current && null !== current.memoizedState;
            renderLanes2 && (newProps = workInProgress2.child, type = null, null !== newProps.alternate && null !== newProps.alternate.memoizedState && null !== newProps.alternate.memoizedState.cachePool && (type = newProps.alternate.memoizedState.cachePool.pool), nextResource = null, null !== newProps.memoizedState && null !== newProps.memoizedState.cachePool && (nextResource = newProps.memoizedState.cachePool.pool), nextResource !== type && (newProps.flags |= 2048));
            renderLanes2 !== current && renderLanes2 && (workInProgress2.child.flags |= 8192);
            scheduleRetryEffect(workInProgress2, workInProgress2.updateQueue);
            bubbleProperties(workInProgress2);
            return null;
          case 4:
            return popHostContainer(), null === current && listenToAllSupportedEvents(workInProgress2.stateNode.containerInfo), workInProgress2.flags |= 67108864, bubbleProperties(workInProgress2), null;
          case 10:
            return popProvider(workInProgress2.type), bubbleProperties(workInProgress2), null;
          case 19:
            popSuspenseListContext(workInProgress2);
            newProps = workInProgress2.memoizedState;
            if (null === newProps) return bubbleProperties(workInProgress2), null;
            type = 0 !== (workInProgress2.flags & 128);
            nextResource = newProps.rendering;
            if (null === nextResource)
              if (type) cutOffTailIfNeeded(newProps, false);
              else {
                if (0 !== workInProgressRootExitStatus || null !== current && 0 !== (current.flags & 128))
                  for (current = workInProgress2.child; null !== current; ) {
                    nextResource = findFirstSuspended(current);
                    if (null !== nextResource) {
                      workInProgress2.flags |= 128;
                      cutOffTailIfNeeded(newProps, false);
                      current = nextResource.updateQueue;
                      workInProgress2.updateQueue = current;
                      scheduleRetryEffect(workInProgress2, current);
                      workInProgress2.subtreeFlags = 0;
                      current = renderLanes2;
                      for (renderLanes2 = workInProgress2.child; null !== renderLanes2; )
                        resetWorkInProgress(renderLanes2, current), renderLanes2 = renderLanes2.sibling;
                      pushSuspenseListContext(
                        workInProgress2,
                        suspenseStackCursor.current & 1 | 2
                      );
                      isHydrating && pushTreeFork(workInProgress2, newProps.treeForkCount);
                      return workInProgress2.child;
                    }
                    current = current.sibling;
                  }
                null !== newProps.tail && now() > workInProgressRootRenderTargetTime && (workInProgress2.flags |= 128, type = true, cutOffTailIfNeeded(newProps, false), workInProgress2.lanes = 4194304);
              }
            else {
              if (!type)
                if (current = findFirstSuspended(nextResource), null !== current) {
                  if (workInProgress2.flags |= 128, type = true, current = current.updateQueue, workInProgress2.updateQueue = current, scheduleRetryEffect(workInProgress2, current), cutOffTailIfNeeded(newProps, true), null === newProps.tail && "collapsed" !== newProps.tailMode && "visible" !== newProps.tailMode && !nextResource.alternate && !isHydrating)
                    return bubbleProperties(workInProgress2), null;
                } else
                  2 * now() - newProps.renderingStartTime > workInProgressRootRenderTargetTime && 536870912 !== renderLanes2 && (workInProgress2.flags |= 128, type = true, cutOffTailIfNeeded(newProps, false), workInProgress2.lanes = 4194304);
              newProps.isBackwards ? (nextResource.sibling = workInProgress2.child, workInProgress2.child = nextResource) : (current = newProps.last, null !== current ? current.sibling = nextResource : workInProgress2.child = nextResource, newProps.last = nextResource);
            }
            if (null !== newProps.tail) {
              current = newProps.tail;
              a: {
                for (renderLanes2 = current; null !== renderLanes2; ) {
                  if (null !== renderLanes2.alternate) {
                    renderLanes2 = false;
                    break a;
                  }
                  renderLanes2 = renderLanes2.sibling;
                }
                renderLanes2 = true;
              }
              newProps.rendering = current;
              newProps.tail = current.sibling;
              newProps.renderingStartTime = now();
              current.sibling = null;
              nextResource = suspenseStackCursor.current;
              nextResource = type ? nextResource & 1 | 2 : nextResource & 1;
              "visible" === newProps.tailMode || "collapsed" === newProps.tailMode || !renderLanes2 || isHydrating ? pushSuspenseListContext(workInProgress2, nextResource) : (renderLanes2 = nextResource, push(suspenseHandlerStackCursor, workInProgress2), push(suspenseStackCursor, renderLanes2), null === shellBoundary && (shellBoundary = workInProgress2));
              isHydrating && pushTreeFork(workInProgress2, newProps.treeForkCount);
              return current;
            }
            bubbleProperties(workInProgress2);
            return null;
          case 22:
          case 23:
            return popSuspenseHandler(workInProgress2), popHiddenContext(), newProps = null !== workInProgress2.memoizedState, null !== current ? null !== current.memoizedState !== newProps && (workInProgress2.flags |= 8192) : newProps && (workInProgress2.flags |= 8192), newProps ? 0 !== (renderLanes2 & 536870912) && 0 === (workInProgress2.flags & 128) && (bubbleProperties(workInProgress2), workInProgress2.subtreeFlags & 6 && (workInProgress2.flags |= 8192)) : bubbleProperties(workInProgress2), renderLanes2 = workInProgress2.updateQueue, null !== renderLanes2 && scheduleRetryEffect(workInProgress2, renderLanes2.retryQueue), renderLanes2 = null, null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (renderLanes2 = current.memoizedState.cachePool.pool), newProps = null, null !== workInProgress2.memoizedState && null !== workInProgress2.memoizedState.cachePool && (newProps = workInProgress2.memoizedState.cachePool.pool), newProps !== renderLanes2 && (workInProgress2.flags |= 2048), null !== current && pop(resumedCache), null;
          case 24:
            return renderLanes2 = null, null !== current && (renderLanes2 = current.memoizedState.cache), workInProgress2.memoizedState.cache !== renderLanes2 && (workInProgress2.flags |= 2048), popProvider(CacheContext), bubbleProperties(workInProgress2), null;
          case 25:
            return null;
          case 30:
            return workInProgress2.flags |= 33554432, bubbleProperties(workInProgress2), null;
        }
        throw Error(formatProdErrorMessage(156, workInProgress2.tag));
      }
      function unwindWork(current, workInProgress2) {
        popTreeContext(workInProgress2);
        switch (workInProgress2.tag) {
          case 1:
            return current = workInProgress2.flags, current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
          case 3:
            return popProvider(CacheContext), popHostContainer(), current = workInProgress2.flags, 0 !== (current & 65536) && 0 === (current & 128) ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
          case 26:
          case 27:
          case 5:
            return popHostContext(workInProgress2), null;
          case 31:
            if (null !== workInProgress2.memoizedState) {
              popSuspenseHandler(workInProgress2);
              if (null === workInProgress2.alternate)
                throw Error(formatProdErrorMessage(340));
              resetHydrationState();
            }
            current = workInProgress2.flags;
            return current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
          case 13:
            popSuspenseHandler(workInProgress2);
            current = workInProgress2.memoizedState;
            if (null !== current && null !== current.dehydrated) {
              if (null === workInProgress2.alternate)
                throw Error(formatProdErrorMessage(340));
              resetHydrationState();
            }
            current = workInProgress2.flags;
            return current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
          case 19:
            return popSuspenseListContext(workInProgress2), current = workInProgress2.flags, current & 65536 ? (workInProgress2.flags = current & -65537 | 128, current = workInProgress2.memoizedState, null !== current && (current.rendering = null, current.tail = null), workInProgress2.flags |= 4, workInProgress2) : null;
          case 4:
            return popHostContainer(), null;
          case 10:
            return popProvider(workInProgress2.type), null;
          case 22:
          case 23:
            return popSuspenseHandler(workInProgress2), popHiddenContext(), null !== current && pop(resumedCache), current = workInProgress2.flags, current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
          case 24:
            return popProvider(CacheContext), null;
          case 25:
            return null;
          default:
            return null;
        }
      }
      function unwindInterruptedWork(current, interruptedWork) {
        popTreeContext(interruptedWork);
        switch (interruptedWork.tag) {
          case 3:
            popProvider(CacheContext);
            popHostContainer();
            break;
          case 26:
          case 27:
          case 5:
            popHostContext(interruptedWork);
            break;
          case 4:
            popHostContainer();
            break;
          case 31:
            null !== interruptedWork.memoizedState && popSuspenseHandler(interruptedWork);
            break;
          case 13:
            popSuspenseHandler(interruptedWork);
            break;
          case 19:
            popSuspenseListContext(interruptedWork);
            break;
          case 10:
            popProvider(interruptedWork.type);
            break;
          case 22:
          case 23:
            popSuspenseHandler(interruptedWork);
            popHiddenContext();
            null !== current && pop(resumedCache);
            break;
          case 24:
            popProvider(CacheContext);
        }
      }
      function commitHookEffectListMount(flags, finishedWork) {
        try {
          var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
          if (null !== lastEffect) {
            var firstEffect = lastEffect.next;
            updateQueue = firstEffect;
            do {
              if ((updateQueue.tag & flags) === flags) {
                lastEffect = void 0;
                var create = updateQueue.create, inst = updateQueue.inst;
                lastEffect = create();
                inst.destroy = lastEffect;
              }
              updateQueue = updateQueue.next;
            } while (updateQueue !== firstEffect);
          }
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
      function commitHookEffectListUnmount(flags, finishedWork, nearestMountedAncestor$jscomp$0) {
        try {
          var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
          if (null !== lastEffect) {
            var firstEffect = lastEffect.next;
            updateQueue = firstEffect;
            do {
              if ((updateQueue.tag & flags) === flags) {
                var inst = updateQueue.inst, destroy = inst.destroy;
                if (void 0 !== destroy) {
                  inst.destroy = void 0;
                  lastEffect = finishedWork;
                  var nearestMountedAncestor = nearestMountedAncestor$jscomp$0, destroy_ = destroy;
                  try {
                    destroy_();
                  } catch (error) {
                    captureCommitPhaseError(
                      lastEffect,
                      nearestMountedAncestor,
                      error
                    );
                  }
                }
              }
              updateQueue = updateQueue.next;
            } while (updateQueue !== firstEffect);
          }
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
      function commitClassCallbacks(finishedWork) {
        var updateQueue = finishedWork.updateQueue;
        if (null !== updateQueue) {
          var instance = finishedWork.stateNode;
          try {
            commitCallbacks(updateQueue, instance);
          } catch (error) {
            captureCommitPhaseError(finishedWork, finishedWork.return, error);
          }
        }
      }
      function safelyCallComponentWillUnmount(current, nearestMountedAncestor, instance) {
        instance.props = resolveClassComponentProps(
          current.type,
          current.memoizedProps
        );
        instance.state = current.memoizedState;
        try {
          instance.componentWillUnmount();
        } catch (error) {
          captureCommitPhaseError(current, nearestMountedAncestor, error);
        }
      }
      function safelyAttachRef(current, nearestMountedAncestor) {
        try {
          var ref = current.ref;
          if (null !== ref) {
            switch (current.tag) {
              case 26:
              case 27:
              case 5:
                var instanceToUse = current.stateNode;
                break;
              case 30:
                var instance = current.stateNode, name = getViewTransitionName(current.memoizedProps, instance);
                if (null === instance.ref || instance.ref.name !== name)
                  instance.ref = createViewTransitionInstance(name);
                instanceToUse = instance.ref;
                break;
              case 7:
                if (null === current.stateNode) {
                  var fragmentInstance = new FragmentInstance(current);
                  traverseVisibleInstancesAndTextInstances(
                    current.child,
                    false,
                    addFragmentHandleToFiber,
                    fragmentInstance,
                    void 0,
                    void 0
                  );
                  current.stateNode = fragmentInstance;
                }
                instanceToUse = current.stateNode;
                break;
              default:
                instanceToUse = current.stateNode;
            }
            "function" === typeof ref ? current.refCleanup = ref(instanceToUse) : ref.current = instanceToUse;
          }
        } catch (error) {
          captureCommitPhaseError(current, nearestMountedAncestor, error);
        }
      }
      function safelyDetachRef(current, nearestMountedAncestor) {
        var ref = current.ref, refCleanup = current.refCleanup;
        if (null !== ref)
          if ("function" === typeof refCleanup)
            try {
              refCleanup();
            } catch (error) {
              captureCommitPhaseError(current, nearestMountedAncestor, error);
            } finally {
              current.refCleanup = null, current = current.alternate, null != current && (current.refCleanup = null);
            }
          else if ("function" === typeof ref)
            try {
              ref(null);
            } catch (error$148) {
              captureCommitPhaseError(current, nearestMountedAncestor, error$148);
            }
          else ref.current = null;
      }
      function commitNewChildToFragmentInstances(fiber, parentFragmentInstances) {
        if ((5 === fiber.tag || 27 === fiber.tag || 6 === fiber.tag) && null === fiber.alternate && null !== parentFragmentInstances)
          for (var i = 0; i < parentFragmentInstances.length; i++)
            commitNewChildToFragmentInstance(
              fiber.stateNode,
              parentFragmentInstances[i]
            );
      }
      function commitFragmentInstanceInsertionEffects(fiber) {
        for (var parent = fiber.return; null !== parent; ) {
          isFragmentInstanceParent(parent) && commitNewChildToFragmentInstance(fiber.stateNode, parent.stateNode);
          if (isFragmentInstanceHostBoundary(parent)) break;
          parent = parent.return;
        }
      }
      function commitFragmentInstanceDeletionEffects(fiber) {
        for (var parent = fiber.return; null !== parent; ) {
          isFragmentInstanceParent(parent) && deleteChildFromFragmentInstance(fiber.stateNode, parent.stateNode);
          if (isFragmentInstanceHostBoundary(parent)) break;
          parent = parent.return;
        }
      }
      function isFragmentInstanceHostBoundary(fiber) {
        return 5 === fiber.tag || 3 === fiber.tag || 27 === fiber.tag;
      }
      function isFragmentInstanceParent(fiber) {
        return fiber && 7 === fiber.tag && null !== fiber.stateNode;
      }
      function commitHostMount(finishedWork) {
        var type = finishedWork.type, props = finishedWork.memoizedProps, instance = finishedWork.stateNode;
        try {
          a: switch (type) {
            case "button":
            case "input":
            case "select":
            case "textarea":
              props.autoFocus && instance.focus();
              break a;
            case "img":
              props.src ? instance.src = props.src : props.srcSet && (instance.srcset = props.srcSet);
          }
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
      function commitHostUpdate(finishedWork, newProps, oldProps) {
        try {
          var domElement = finishedWork.stateNode;
          updateProperties(domElement, finishedWork.type, oldProps, newProps);
          domElement[internalPropsKey] = newProps;
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
      function isHostParent(fiber) {
        return 5 === fiber.tag || 3 === fiber.tag || 26 === fiber.tag || 27 === fiber.tag && isSingletonScope(fiber.type) || 4 === fiber.tag;
      }
      function getHostSibling(fiber) {
        a: for (; ; ) {
          for (; null === fiber.sibling; ) {
            if (null === fiber.return || isHostParent(fiber.return)) return null;
            fiber = fiber.return;
          }
          fiber.sibling.return = fiber.return;
          for (fiber = fiber.sibling; 5 !== fiber.tag && 6 !== fiber.tag && 18 !== fiber.tag; ) {
            if (27 === fiber.tag && isSingletonScope(fiber.type)) continue a;
            if (fiber.flags & 2) continue a;
            if (null === fiber.child || 4 === fiber.tag) continue a;
            else fiber.child.return = fiber, fiber = fiber.child;
          }
          if (!(fiber.flags & 2)) return fiber.stateNode;
        }
      }
      function insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances) {
        var tag = node.tag;
        if (5 === tag || 6 === tag)
          tag = node.stateNode, before ? (9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent).insertBefore(tag, before) : (before = 9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent, before.appendChild(tag), parent = parent._reactRootContainer, null !== parent && void 0 !== parent || null !== before.onclick || (before.onclick = noop$1)), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = true;
        else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode, before = null)), node = node.child, null !== node))
          for (insertOrAppendPlacementNodeIntoContainer(
            node,
            before,
            parent,
            parentFragmentInstances
          ), node = node.sibling; null !== node; )
            insertOrAppendPlacementNodeIntoContainer(
              node,
              before,
              parent,
              parentFragmentInstances
            ), node = node.sibling;
      }
      function insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances) {
        var tag = node.tag;
        if (5 === tag || 6 === tag)
          tag = node.stateNode, before ? parent.insertBefore(tag, before) : parent.appendChild(tag), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = true;
        else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode)), node = node.child, null !== node))
          for (insertOrAppendPlacementNode(
            node,
            before,
            parent,
            parentFragmentInstances
          ), node = node.sibling; null !== node; )
            insertOrAppendPlacementNode(
              node,
              before,
              parent,
              parentFragmentInstances
            ), node = node.sibling;
      }
      function commitHostSingletonAcquisition(finishedWork) {
        var singleton = finishedWork.stateNode, props = finishedWork.memoizedProps;
        try {
          for (var type = finishedWork.type, attributes = singleton.attributes; attributes.length; )
            singleton.removeAttributeNode(attributes[0]);
          setInitialProperties(singleton, type, props);
          singleton[internalInstanceKey] = finishedWork;
          singleton[internalPropsKey] = props;
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
      var shouldStartViewTransition = false;
      var appearingViewTransitions = null;
      function trackEnterViewTransitions(placement) {
        if (30 === placement.tag || 0 !== (placement.subtreeFlags & 33554432))
          shouldStartViewTransition = true;
      }
      var viewTransitionCancelableChildren = null;
      function pushViewTransitionCancelableScope() {
        var prevChildren = viewTransitionCancelableChildren;
        viewTransitionCancelableChildren = null;
        return prevChildren;
      }
      var viewTransitionHostInstanceIdx = 0;
      function applyViewTransitionToHostInstances(fiber, name, className, collectMeasurements, stopAtNestedViewTransitions) {
        viewTransitionHostInstanceIdx = 0;
        return applyViewTransitionToHostInstancesRecursive(
          fiber.child,
          name,
          className,
          collectMeasurements,
          stopAtNestedViewTransitions
        );
      }
      function applyViewTransitionToHostInstancesRecursive(child, name, className, collectMeasurements, stopAtNestedViewTransitions) {
        for (var inViewport = false; null !== child; ) {
          if (5 === child.tag) {
            var instance = child.stateNode;
            if (null !== collectMeasurements) {
              var measurement = measureInstance(instance);
              collectMeasurements.push(measurement);
              measurement.view && (inViewport = true);
            } else
              inViewport || measureInstance(instance).view && (inViewport = true);
            shouldStartViewTransition = true;
            applyViewTransitionName(
              instance,
              0 === viewTransitionHostInstanceIdx ? name : name + "_" + viewTransitionHostInstanceIdx,
              className
            );
            viewTransitionHostInstanceIdx++;
          } else if (22 !== child.tag || null === child.memoizedState)
            30 === child.tag && stopAtNestedViewTransitions || applyViewTransitionToHostInstancesRecursive(
              child.child,
              name,
              className,
              collectMeasurements,
              stopAtNestedViewTransitions
            ) && (inViewport = true);
          child = child.sibling;
        }
        return inViewport;
      }
      function restoreViewTransitionOnHostInstances(child, stopAtNestedViewTransitions) {
        for (; null !== child; ) {
          if (5 === child.tag)
            restoreViewTransitionName(child.stateNode, child.memoizedProps);
          else if (22 !== child.tag || null === child.memoizedState)
            30 === child.tag && stopAtNestedViewTransitions || restoreViewTransitionOnHostInstances(
              child.child,
              stopAtNestedViewTransitions
            );
          child = child.sibling;
        }
      }
      function commitAppearingPairViewTransitions(placement) {
        if (0 !== (placement.subtreeFlags & 18874368))
          for (placement = placement.child; null !== placement; ) {
            if (22 !== placement.tag || null === placement.memoizedState) {
              if (commitAppearingPairViewTransitions(placement), 30 === placement.tag && 0 !== (placement.flags & 18874368) && placement.stateNode.paired) {
                var props = placement.memoizedProps;
                if (null == props.name || "auto" === props.name)
                  throw Error(formatProdErrorMessage(544));
                var name = props.name;
                props = getViewTransitionClassName(props.default, props.share);
                "none" !== props && (applyViewTransitionToHostInstances(
                  placement,
                  name,
                  props,
                  null,
                  false
                ) || restoreViewTransitionOnHostInstances(placement.child, false));
              }
            }
            placement = placement.sibling;
          }
      }
      function commitEnterViewTransitions(placement, gesture) {
        if (30 === placement.tag) {
          var state = placement.stateNode, props = placement.memoizedProps, name = getViewTransitionName(props, state), className = getViewTransitionClassName(
            props.default,
            state.paired ? props.share : props.enter
          );
          "none" !== className ? applyViewTransitionToHostInstances(placement, name, className, null, false) ? (commitAppearingPairViewTransitions(placement), state.paired || gesture || scheduleViewTransitionEvent(placement, props.onEnter)) : restoreViewTransitionOnHostInstances(placement.child, false) : commitAppearingPairViewTransitions(placement);
        } else if (0 !== (placement.subtreeFlags & 33554432))
          for (placement = placement.child; null !== placement; )
            commitEnterViewTransitions(placement, gesture), placement = placement.sibling;
        else commitAppearingPairViewTransitions(placement);
      }
      function commitDeletedPairViewTransitions(deletion) {
        if (null !== appearingViewTransitions && 0 !== appearingViewTransitions.size) {
          var pairs = appearingViewTransitions;
          if (0 !== (deletion.subtreeFlags & 18874368))
            for (deletion = deletion.child; null !== deletion; ) {
              if (22 !== deletion.tag || null === deletion.memoizedState) {
                if (30 === deletion.tag && 0 !== (deletion.flags & 18874368)) {
                  var props = deletion.memoizedProps, name = props.name;
                  if (null != name && "auto" !== name) {
                    var pair = pairs.get(name);
                    if (void 0 !== pair) {
                      var className = getViewTransitionClassName(
                        props.default,
                        props.share
                      );
                      "none" !== className && (applyViewTransitionToHostInstances(
                        deletion,
                        name,
                        className,
                        null,
                        false
                      ) ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, scheduleViewTransitionEvent(deletion, props.onShare)) : restoreViewTransitionOnHostInstances(deletion.child, false));
                      pairs.delete(name);
                      if (0 === pairs.size) break;
                    }
                  }
                }
                commitDeletedPairViewTransitions(deletion);
              }
              deletion = deletion.sibling;
            }
        }
      }
      function commitExitViewTransitions(deletion) {
        if (30 === deletion.tag) {
          var props = deletion.memoizedProps, name = getViewTransitionName(props, deletion.stateNode), pair = null !== appearingViewTransitions ? appearingViewTransitions.get(name) : void 0, className = getViewTransitionClassName(
            props.default,
            void 0 !== pair ? props.share : props.exit
          );
          "none" !== className && (applyViewTransitionToHostInstances(deletion, name, className, null, false) ? void 0 !== pair ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, appearingViewTransitions.delete(name), scheduleViewTransitionEvent(deletion, props.onShare)) : scheduleViewTransitionEvent(deletion, props.onExit) : restoreViewTransitionOnHostInstances(deletion.child, false));
          null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
        } else if (0 !== (deletion.subtreeFlags & 33554432))
          for (deletion = deletion.child; null !== deletion; )
            commitExitViewTransitions(deletion), deletion = deletion.sibling;
        else
          null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
      }
      function commitNestedViewTransitions(changedParent) {
        for (changedParent = changedParent.child; null !== changedParent; ) {
          if (30 === changedParent.tag) {
            var props = changedParent.memoizedProps, name = getViewTransitionName(props, changedParent.stateNode);
            props = getViewTransitionClassName(props.default, props.update);
            changedParent.flags &= -5;
            "none" !== props && applyViewTransitionToHostInstances(
              changedParent,
              name,
              props,
              changedParent.memoizedState = [],
              false
            );
          } else
            0 !== (changedParent.subtreeFlags & 33554432) && commitNestedViewTransitions(changedParent);
          changedParent = changedParent.sibling;
        }
      }
      function restorePairedViewTransitions(parent) {
        if (0 !== (parent.subtreeFlags & 18874368))
          for (parent = parent.child; null !== parent; ) {
            if (22 !== parent.tag || null === parent.memoizedState) {
              if (30 === parent.tag && 0 !== (parent.flags & 18874368)) {
                var instance = parent.stateNode;
                null !== instance.paired && (instance.paired = null, restoreViewTransitionOnHostInstances(parent.child, false));
              }
              restorePairedViewTransitions(parent);
            }
            parent = parent.sibling;
          }
      }
      function restoreEnterOrExitViewTransitions(fiber) {
        if (30 === fiber.tag)
          fiber.stateNode.paired = null, restoreViewTransitionOnHostInstances(fiber.child, false), restorePairedViewTransitions(fiber);
        else if (0 !== (fiber.subtreeFlags & 33554432))
          for (fiber = fiber.child; null !== fiber; )
            restoreEnterOrExitViewTransitions(fiber), fiber = fiber.sibling;
        else restorePairedViewTransitions(fiber);
      }
      function restoreNestedViewTransitions(changedParent) {
        for (changedParent = changedParent.child; null !== changedParent; )
          30 === changedParent.tag ? restoreViewTransitionOnHostInstances(changedParent.child, false) : 0 !== (changedParent.subtreeFlags & 33554432) && restoreNestedViewTransitions(changedParent), changedParent = changedParent.sibling;
      }
      function measureViewTransitionHostInstancesRecursive(parentViewTransition, child, newName, oldName, className, previousMeasurements, stopAtNestedViewTransitions) {
        for (var inViewport = false; null !== child; ) {
          if (5 === child.tag) {
            var instance = child.stateNode;
            if (null !== previousMeasurements && viewTransitionHostInstanceIdx < previousMeasurements.length) {
              var previousMeasurement = previousMeasurements[viewTransitionHostInstanceIdx], nextMeasurement = measureInstance(instance);
              if (previousMeasurement.view || nextMeasurement.view) inViewport = true;
              var JSCompiler_temp;
              if (JSCompiler_temp = 0 === (parentViewTransition.flags & 4))
                if (nextMeasurement.clip) JSCompiler_temp = true;
                else {
                  JSCompiler_temp = previousMeasurement.rect;
                  var newRect = nextMeasurement.rect;
                  JSCompiler_temp = JSCompiler_temp.y !== newRect.y || JSCompiler_temp.x !== newRect.x || JSCompiler_temp.height !== newRect.height || JSCompiler_temp.width !== newRect.width;
                }
              JSCompiler_temp && (parentViewTransition.flags |= 4);
              nextMeasurement.abs ? nextMeasurement = !previousMeasurement.abs : (previousMeasurement = previousMeasurement.rect, nextMeasurement = nextMeasurement.rect, nextMeasurement = previousMeasurement.height !== nextMeasurement.height || previousMeasurement.width !== nextMeasurement.width);
              nextMeasurement && (parentViewTransition.flags |= 32);
            } else parentViewTransition.flags |= 32;
            0 !== (parentViewTransition.flags & 4) && applyViewTransitionName(
              instance,
              0 === viewTransitionHostInstanceIdx ? newName : newName + "_" + viewTransitionHostInstanceIdx,
              className
            );
            inViewport && 0 !== (parentViewTransition.flags & 4) || (null === viewTransitionCancelableChildren && (viewTransitionCancelableChildren = []), viewTransitionCancelableChildren.push(
              instance,
              0 === viewTransitionHostInstanceIdx ? oldName : oldName + "_" + viewTransitionHostInstanceIdx,
              child.memoizedProps
            ));
            viewTransitionHostInstanceIdx++;
          } else if (22 !== child.tag || null === child.memoizedState)
            30 === child.tag && stopAtNestedViewTransitions ? parentViewTransition.flags |= child.flags & 32 : measureViewTransitionHostInstancesRecursive(
              parentViewTransition,
              child.child,
              newName,
              oldName,
              className,
              previousMeasurements,
              stopAtNestedViewTransitions
            ) && (inViewport = true);
          child = child.sibling;
        }
        return inViewport;
      }
      function measureNestedViewTransitions(changedParent, gesture) {
        for (changedParent = changedParent.child; null !== changedParent; ) {
          if (30 === changedParent.tag) {
            var props = changedParent.memoizedProps, state = changedParent.stateNode, name = getViewTransitionName(props, state), className = getViewTransitionClassName(props.default, props.update);
            if (gesture) {
              state = state.clones;
              var previousMeasurements = null === state ? null : state.map(measureClonedInstance);
            } else
              previousMeasurements = changedParent.memoizedState, changedParent.memoizedState = null;
            state = changedParent;
            var child = changedParent.child;
            viewTransitionHostInstanceIdx = 0;
            name = measureViewTransitionHostInstancesRecursive(
              state,
              child,
              name,
              name,
              className,
              previousMeasurements,
              false
            );
            0 !== (changedParent.flags & 4) && name && (gesture || scheduleViewTransitionEvent(changedParent, props.onUpdate));
          } else
            0 !== (changedParent.subtreeFlags & 33554432) && measureNestedViewTransitions(changedParent, gesture);
          changedParent = changedParent.sibling;
        }
      }
      var offscreenSubtreeIsHidden = false;
      var offscreenSubtreeWasHidden = false;
      var offscreenDirectParentIsHidden = false;
      var needsFormReset = false;
      var PossiblyWeakSet = "function" === typeof WeakSet ? WeakSet : Set;
      var nextEffect = null;
      var viewTransitionContextChanged = false;
      var inUpdateViewTransition = false;
      var rootViewTransitionAffected = false;
      var rootViewTransitionNameCanceled = false;
      function commitBeforeMutationEffects(root2, firstChild, committedLanes) {
        root2 = root2.containerInfo;
        eventsEnabled = _enabled;
        root2 = getActiveElementDeep(root2);
        if (hasSelectionCapabilities(root2)) {
          if ("selectionStart" in root2)
            var JSCompiler_temp = {
              start: root2.selectionStart,
              end: root2.selectionEnd
            };
          else
            a: {
              JSCompiler_temp = (JSCompiler_temp = root2.ownerDocument) && JSCompiler_temp.defaultView || window;
              var selection = JSCompiler_temp.getSelection && JSCompiler_temp.getSelection();
              if (selection && 0 !== selection.rangeCount) {
                JSCompiler_temp = selection.anchorNode;
                var anchorOffset = selection.anchorOffset, focusNode = selection.focusNode;
                selection = selection.focusOffset;
                try {
                  JSCompiler_temp.nodeType, focusNode.nodeType;
                } catch (e$21) {
                  JSCompiler_temp = null;
                  break a;
                }
                var length = 0, start = -1, end = -1, indexWithinAnchor = 0, indexWithinFocus = 0, node = root2, parentNode = null;
                b: for (; ; ) {
                  for (var next; ; ) {
                    node !== JSCompiler_temp || 0 !== anchorOffset && 3 !== node.nodeType || (start = length + anchorOffset);
                    node !== focusNode || 0 !== selection && 3 !== node.nodeType || (end = length + selection);
                    3 === node.nodeType && (length += node.nodeValue.length);
                    if (null === (next = node.firstChild)) break;
                    parentNode = node;
                    node = next;
                  }
                  for (; ; ) {
                    if (node === root2) break b;
                    parentNode === JSCompiler_temp && ++indexWithinAnchor === anchorOffset && (start = length);
                    parentNode === focusNode && ++indexWithinFocus === selection && (end = length);
                    if (null !== (next = node.nextSibling)) break;
                    node = parentNode;
                    parentNode = node.parentNode;
                  }
                  node = next;
                }
                JSCompiler_temp = -1 === start || -1 === end ? null : { start, end };
              } else JSCompiler_temp = null;
            }
          JSCompiler_temp = JSCompiler_temp || { start: 0, end: 0 };
        } else JSCompiler_temp = null;
        selectionInformation = { focusedElem: root2, selectionRange: JSCompiler_temp };
        _enabled = false;
        committedLanes = (committedLanes & 335544064) === committedLanes;
        nextEffect = firstChild;
        for (firstChild = committedLanes ? 9270 : 1024; null !== nextEffect; ) {
          root2 = nextEffect;
          if (committedLanes && (JSCompiler_temp = root2.deletions, null !== JSCompiler_temp))
            for (anchorOffset = 0; anchorOffset < JSCompiler_temp.length; anchorOffset++)
              committedLanes && commitExitViewTransitions(JSCompiler_temp[anchorOffset]);
          if (null === root2.alternate && 0 !== (root2.flags & 2))
            committedLanes && trackEnterViewTransitions(root2), commitBeforeMutationEffects_complete(committedLanes);
          else {
            if (22 === root2.tag) {
              if (JSCompiler_temp = root2.alternate, null !== root2.memoizedState) {
                null !== JSCompiler_temp && null === JSCompiler_temp.memoizedState && committedLanes && commitExitViewTransitions(JSCompiler_temp);
                commitBeforeMutationEffects_complete(committedLanes);
                continue;
              } else if (null !== JSCompiler_temp && null !== JSCompiler_temp.memoizedState) {
                committedLanes && trackEnterViewTransitions(root2);
                commitBeforeMutationEffects_complete(committedLanes);
                continue;
              }
            }
            JSCompiler_temp = root2.child;
            0 !== (root2.subtreeFlags & firstChild) && null !== JSCompiler_temp ? (JSCompiler_temp.return = root2, nextEffect = JSCompiler_temp) : (committedLanes && commitNestedViewTransitions(root2), commitBeforeMutationEffects_complete(committedLanes));
          }
        }
        appearingViewTransitions = null;
      }
      function commitBeforeMutationEffects_complete(isViewTransitionEligible$jscomp$0) {
        for (; null !== nextEffect; ) {
          var fiber = nextEffect, isViewTransitionEligible = isViewTransitionEligible$jscomp$0, current = fiber.alternate, flags = fiber.flags;
          switch (fiber.tag) {
            case 0:
            case 11:
            case 15:
              break;
            case 1:
              if (0 !== (flags & 1024) && null !== current) {
                isViewTransitionEligible = void 0;
                flags = current.memoizedProps;
                current = current.memoizedState;
                var instance = fiber.stateNode;
                try {
                  var resolvedPrevProps = resolveClassComponentProps(
                    fiber.type,
                    flags
                  );
                  isViewTransitionEligible = instance.getSnapshotBeforeUpdate(
                    resolvedPrevProps,
                    current
                  );
                  instance.__reactInternalSnapshotBeforeUpdate = isViewTransitionEligible;
                } catch (error) {
                  captureCommitPhaseError(fiber, fiber.return, error);
                }
              }
              break;
            case 3:
              if (0 !== (flags & 1024)) {
                if (current = fiber.stateNode.containerInfo, isViewTransitionEligible = current.nodeType, 9 === isViewTransitionEligible)
                  clearContainerSparingly(current);
                else if (1 === isViewTransitionEligible)
                  switch (current.nodeName) {
                    case "HEAD":
                    case "HTML":
                    case "BODY":
                      clearContainerSparingly(current);
                      break;
                    default:
                      current.textContent = "";
                  }
              }
              break;
            case 5:
            case 26:
            case 27:
            case 6:
            case 4:
            case 17:
              break;
            case 30:
              isViewTransitionEligible && null !== current && (isViewTransitionEligible = getViewTransitionName(
                current.memoizedProps,
                current.stateNode
              ), flags = fiber.memoizedProps, flags = getViewTransitionClassName(flags.default, flags.update), "none" !== flags && applyViewTransitionToHostInstances(
                current,
                isViewTransitionEligible,
                flags,
                current.memoizedState = [],
                true
              ));
              break;
            default:
              if (0 !== (flags & 1024)) throw Error(formatProdErrorMessage(163));
          }
          current = fiber.sibling;
          if (null !== current) {
            current.return = fiber.return;
            nextEffect = current;
            break;
          }
          nextEffect = fiber.return;
        }
      }
      function commitLayoutEffectOnFiber(finishedRoot, current, finishedWork) {
        var flags = finishedWork.flags;
        switch (finishedWork.tag) {
          case 0:
          case 11:
          case 15:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
            flags & 4 && commitHookEffectListMount(5, finishedWork);
            break;
          case 1:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
            if (flags & 4)
              if (finishedRoot = finishedWork.stateNode, null === current)
                try {
                  finishedRoot.componentDidMount();
                } catch (error) {
                  captureCommitPhaseError(finishedWork, finishedWork.return, error);
                }
              else {
                var prevProps = resolveClassComponentProps(
                  finishedWork.type,
                  current.memoizedProps
                );
                current = current.memoizedState;
                try {
                  finishedRoot.componentDidUpdate(
                    prevProps,
                    current,
                    finishedRoot.__reactInternalSnapshotBeforeUpdate
                  );
                } catch (error$146) {
                  captureCommitPhaseError(
                    finishedWork,
                    finishedWork.return,
                    error$146
                  );
                }
              }
            flags & 64 && commitClassCallbacks(finishedWork);
            flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 3:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
            if (flags & 64 && (finishedRoot = finishedWork.updateQueue, null !== finishedRoot)) {
              current = null;
              if (null !== finishedWork.child)
                switch (finishedWork.child.tag) {
                  case 27:
                  case 5:
                    current = finishedWork.child.stateNode;
                    break;
                  case 1:
                    current = finishedWork.child.stateNode;
                }
              try {
                commitCallbacks(finishedRoot, current);
              } catch (error) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error);
              }
            }
            break;
          case 27:
            null === current && flags & 4 && commitHostSingletonAcquisition(finishedWork);
          case 26:
          case 5:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
            null === current && flags & 4 && commitHostMount(finishedWork);
            flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 12:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
            break;
          case 31:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
            flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
            break;
          case 13:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
            flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
            flags & 64 && (finishedRoot = finishedWork.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot && (finishedWork = retryDehydratedSuspenseBoundary.bind(
              null,
              finishedWork
            ), registerSuspenseInstanceRetry(finishedRoot, finishedWork))));
            break;
          case 22:
            flags = null !== finishedWork.memoizedState || offscreenSubtreeIsHidden;
            if (!flags) {
              var newOffscreenSubtreeWasHidden = null !== current && null !== current.memoizedState || offscreenSubtreeWasHidden;
              current = offscreenSubtreeIsHidden;
              prevProps = offscreenSubtreeWasHidden;
              offscreenSubtreeIsHidden = flags;
              (offscreenSubtreeWasHidden = newOffscreenSubtreeWasHidden) && !prevProps ? (flags = 2, 0 !== (finishedWork.subtreeFlags & 8772) && (flags |= 1), recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                flags
              )) : recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
              offscreenSubtreeIsHidden = current;
              offscreenSubtreeWasHidden = prevProps;
            }
            break;
          case 30:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
            flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 7:
            flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
          default:
            recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
        }
      }
      function hideOrUnhideAllChildren(parentFiber, isHidden) {
        for (parentFiber = parentFiber.child; null !== parentFiber; )
          hideOrUnhideAllChildrenOnFiber(parentFiber, isHidden), parentFiber = parentFiber.sibling;
      }
      function hideOrUnhideAllChildrenOnFiber(fiber, isHidden) {
        switch (fiber.tag) {
          case 5:
          case 26:
            try {
              var instance = fiber.stateNode;
              if (isHidden) {
                var style2 = instance.style;
                "function" === typeof style2.setProperty ? style2.setProperty("display", "none", "important") : style2.display = "none";
              } else {
                var instance$jscomp$0 = fiber.stateNode, styleProp = fiber.memoizedProps.style, display = void 0 !== styleProp && null !== styleProp && styleProp.hasOwnProperty("display") ? styleProp.display : null;
                instance$jscomp$0.style.display = null == display || "boolean" === typeof display ? "" : ("" + display).trim();
              }
            } catch (error) {
              captureCommitPhaseError(fiber, fiber.return, error);
            }
            hideOrUnhideNearestPortals(fiber, isHidden);
            break;
          case 6:
            try {
              fiber.stateNode.nodeValue = isHidden ? "" : fiber.memoizedProps, viewTransitionMutationContext = true;
            } catch (error) {
              captureCommitPhaseError(fiber, fiber.return, error);
            }
            break;
          case 18:
            try {
              var instance$jscomp$1 = fiber.stateNode;
              isHidden ? hideOrUnhideDehydratedBoundary(instance$jscomp$1, true) : hideOrUnhideDehydratedBoundary(fiber.stateNode, false);
            } catch (error) {
              captureCommitPhaseError(fiber, fiber.return, error);
            }
            break;
          case 22:
          case 23:
            null === fiber.memoizedState && hideOrUnhideAllChildren(fiber, isHidden);
            break;
          default:
            hideOrUnhideAllChildren(fiber, isHidden);
        }
      }
      function hideOrUnhideNearestPortals(parentFiber, isHidden$jscomp$0) {
        if (parentFiber.subtreeFlags & 67108864)
          for (parentFiber = parentFiber.child; null !== parentFiber; ) {
            a: {
              var fiber = parentFiber, isHidden = isHidden$jscomp$0;
              switch (fiber.tag) {
                case 4:
                  hideOrUnhideAllChildrenOnFiber(fiber, isHidden);
                  break a;
                case 22:
                  null === fiber.memoizedState && hideOrUnhideNearestPortals(fiber, isHidden);
                  break a;
                default:
                  hideOrUnhideNearestPortals(fiber, isHidden);
              }
            }
            parentFiber = parentFiber.sibling;
          }
      }
      function detachFiberAfterEffects(fiber) {
        var alternate = fiber.alternate;
        null !== alternate && (fiber.alternate = null, detachFiberAfterEffects(alternate));
        fiber.child = null;
        fiber.deletions = null;
        fiber.sibling = null;
        5 === fiber.tag && (alternate = fiber.stateNode, null !== alternate && detachDeletedInstance(alternate));
        fiber.stateNode = null;
        fiber.return = null;
        fiber.dependencies = null;
        fiber.memoizedProps = null;
        fiber.memoizedState = null;
        fiber.pendingProps = null;
        fiber.stateNode = null;
        fiber.updateQueue = null;
      }
      var hostParent = null;
      var hostParentIsContainer = false;
      function recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, parent) {
        for (parent = parent.child; null !== parent; )
          commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, parent), parent = parent.sibling;
      }
      function commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, deletedFiber) {
        if (injectedHook && "function" === typeof injectedHook.onCommitFiberUnmount)
          try {
            injectedHook.onCommitFiberUnmount(rendererID, deletedFiber);
          } catch (err) {
          }
        switch (deletedFiber.tag) {
          case 26:
            offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            deletedFiber.memoizedState ? deletedFiber.memoizedState.count-- : deletedFiber.stateNode && !offscreenSubtreeWasHidden && (deletedFiber = deletedFiber.stateNode, deletedFiber.parentNode.removeChild(deletedFiber));
            break;
          case 27:
            offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
            commitFragmentInstanceDeletionEffects(deletedFiber);
            var prevHostParent = hostParent, prevHostParentIsContainer = hostParentIsContainer;
            isSingletonScope(deletedFiber.type) && (hostParent = deletedFiber.stateNode, hostParentIsContainer = false);
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            releaseSingletonInstance(
              deletedFiber.stateNode,
              deletedFiber.type,
              deletedFiber.memoizedProps
            );
            hostParent = prevHostParent;
            hostParentIsContainer = prevHostParentIsContainer;
            break;
          case 5:
            offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor), commitFragmentInstanceDeletionEffects(deletedFiber);
          case 6:
            6 === deletedFiber.tag && commitFragmentInstanceDeletionEffects(deletedFiber);
            prevHostParent = hostParent;
            prevHostParentIsContainer = hostParentIsContainer;
            hostParent = null;
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            hostParent = prevHostParent;
            hostParentIsContainer = prevHostParentIsContainer;
            if (null !== hostParent)
              if (hostParentIsContainer)
                try {
                  (9 === hostParent.nodeType ? hostParent.body : "HTML" === hostParent.nodeName ? hostParent.ownerDocument.body : hostParent).removeChild(deletedFiber.stateNode), viewTransitionMutationContext = true;
                } catch (error) {
                  captureCommitPhaseError(
                    deletedFiber,
                    nearestMountedAncestor,
                    error
                  );
                }
              else
                try {
                  hostParent.removeChild(deletedFiber.stateNode), viewTransitionMutationContext = true;
                } catch (error) {
                  captureCommitPhaseError(
                    deletedFiber,
                    nearestMountedAncestor,
                    error
                  );
                }
            break;
          case 18:
            null !== hostParent && (hostParentIsContainer ? (finishedRoot = hostParent, clearHydrationBoundary(
              9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot,
              deletedFiber.stateNode
            ), retryIfBlockedOn(finishedRoot)) : clearHydrationBoundary(hostParent, deletedFiber.stateNode));
            break;
          case 4:
            prevHostParent = hostParent;
            prevHostParentIsContainer = hostParentIsContainer;
            hostParent = deletedFiber.stateNode.containerInfo;
            hostParentIsContainer = true;
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            hostParent = prevHostParent;
            hostParentIsContainer = prevHostParentIsContainer;
            break;
          case 0:
          case 11:
          case 14:
          case 15:
            commitHookEffectListUnmount(2, deletedFiber, nearestMountedAncestor);
            offscreenSubtreeWasHidden || commitHookEffectListUnmount(4, deletedFiber, nearestMountedAncestor);
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            break;
          case 1:
            offscreenSubtreeWasHidden || (safelyDetachRef(deletedFiber, nearestMountedAncestor), prevHostParent = deletedFiber.stateNode, "function" === typeof prevHostParent.componentWillUnmount && safelyCallComponentWillUnmount(
              deletedFiber,
              nearestMountedAncestor,
              prevHostParent
            ));
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            break;
          case 21:
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            break;
          case 22:
            offscreenSubtreeWasHidden = (prevHostParent = offscreenSubtreeWasHidden) || null !== deletedFiber.memoizedState;
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            offscreenSubtreeWasHidden = prevHostParent;
            break;
          case 30:
            safelyDetachRef(deletedFiber, nearestMountedAncestor);
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            break;
          case 7:
            offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
            break;
          default:
            recursivelyTraverseDeletionEffects(
              finishedRoot,
              nearestMountedAncestor,
              deletedFiber
            );
        }
      }
      function commitActivityHydrationCallbacks(finishedRoot, finishedWork) {
        if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot))) {
          finishedRoot = finishedRoot.dehydrated;
          try {
            retryIfBlockedOn(finishedRoot);
          } catch (error) {
            captureCommitPhaseError(finishedWork, finishedWork.return, error);
          }
        }
      }
      function commitSuspenseHydrationCallbacks(finishedRoot, finishedWork) {
        if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot))))
          try {
            retryIfBlockedOn(finishedRoot);
          } catch (error) {
            captureCommitPhaseError(finishedWork, finishedWork.return, error);
          }
      }
      function getRetryCache(finishedWork) {
        switch (finishedWork.tag) {
          case 31:
          case 13:
          case 19:
            var retryCache = finishedWork.stateNode;
            null === retryCache && (retryCache = finishedWork.stateNode = new PossiblyWeakSet());
            return retryCache;
          case 22:
            return finishedWork = finishedWork.stateNode, retryCache = finishedWork._retryCache, null === retryCache && (retryCache = finishedWork._retryCache = new PossiblyWeakSet()), retryCache;
          default:
            throw Error(formatProdErrorMessage(435, finishedWork.tag));
        }
      }
      function attachSuspenseRetryListeners(finishedWork, wakeables) {
        var retryCache = getRetryCache(finishedWork);
        wakeables.forEach(function(wakeable) {
          if (!retryCache.has(wakeable)) {
            retryCache.add(wakeable);
            var retry = resolveRetryWakeable.bind(null, finishedWork, wakeable);
            wakeable.then(retry, retry);
          }
        });
      }
      function recursivelyTraverseMutationEffects(root$jscomp$0, parentFiber, lanes) {
        var deletions = parentFiber.deletions;
        if (null !== deletions)
          for (var i = 0; i < deletions.length; i++) {
            var childToDelete = deletions[i], root2 = root$jscomp$0, returnFiber = parentFiber, parent = returnFiber;
            a: for (; null !== parent; ) {
              switch (parent.tag) {
                case 27:
                  if (isSingletonScope(parent.type)) {
                    hostParent = parent.stateNode;
                    hostParentIsContainer = false;
                    break a;
                  }
                  break;
                case 5:
                  hostParent = parent.stateNode;
                  hostParentIsContainer = false;
                  break a;
                case 3:
                case 4:
                  hostParent = parent.stateNode.containerInfo;
                  hostParentIsContainer = true;
                  break a;
              }
              parent = parent.return;
            }
            if (null === hostParent) throw Error(formatProdErrorMessage(160));
            commitDeletionEffectsOnFiber(root2, returnFiber, childToDelete);
            hostParent = null;
            hostParentIsContainer = false;
            root2 = childToDelete.alternate;
            null !== root2 && (root2.return = null);
            childToDelete.return = null;
          }
        if (parentFiber.subtreeFlags & 13886)
          for (parentFiber = parentFiber.child; null !== parentFiber; )
            commitMutationEffectsOnFiber(parentFiber, root$jscomp$0, lanes), parentFiber = parentFiber.sibling;
      }
      var currentHoistableRoot = null;
      function commitMutationEffectsOnFiber(finishedWork, root2, lanes) {
        var current = finishedWork.alternate, flags = finishedWork.flags;
        switch (finishedWork.tag) {
          case 0:
          case 11:
          case 14:
          case 15:
            if (flags & 4 && (current = finishedWork.updateQueue, current = null !== current ? current.events : null, null !== current))
              for (var ii = 0; ii < current.length; ii++) {
                var _eventPayloads$ii2 = current[ii];
                _eventPayloads$ii2.ref.impl = _eventPayloads$ii2.nextImpl;
              }
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            flags & 4 && (commitHookEffectListUnmount(3, finishedWork, finishedWork.return), commitHookEffectListMount(3, finishedWork), commitHookEffectListUnmount(5, finishedWork, finishedWork.return));
            break;
          case 1:
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
            flags & 64 && offscreenSubtreeIsHidden && (finishedWork = finishedWork.updateQueue, null !== finishedWork && (root2 = finishedWork.callbacks, null !== root2 && (lanes = finishedWork.shared.hiddenCallbacks, finishedWork.shared.hiddenCallbacks = null === lanes ? root2 : lanes.concat(root2))));
            break;
          case 26:
            ii = currentHoistableRoot;
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
            if (flags & 4)
              if (flags = null !== current ? current.memoizedState : null, lanes = finishedWork.memoizedState, null === current)
                if (null === lanes)
                  if (null === finishedWork.stateNode)
                    if (offscreenSubtreeIsHidden)
                      finishedWork.stateNode = createHoistableInstance(
                        finishedWork.type,
                        finishedWork.memoizedProps,
                        root2.containerInfo,
                        finishedWork
                      );
                    else {
                      a: {
                        root2 = finishedWork.type;
                        lanes = finishedWork.memoizedProps;
                        flags = ii.ownerDocument || ii;
                        b: switch (root2) {
                          case "title":
                            current = flags.getElementsByTagName("title")[0];
                            if (!current || current[internalHoistableMarker] || current[internalInstanceKey] || "http://www.w3.org/2000/svg" === current.namespaceURI || current.hasAttribute("itemprop"))
                              current = flags.createElement(root2), flags.head.insertBefore(
                                current,
                                flags.querySelector("head > title")
                              );
                            setInitialProperties(current, root2, lanes);
                            current[internalInstanceKey] = finishedWork;
                            markNodeAsHoistable(current);
                            root2 = current;
                            break a;
                          case "link":
                            if (ii = getHydratableHoistableCache(
                              "link",
                              "href",
                              flags
                            ).get(root2 + (lanes.href || ""))) {
                              for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++)
                                if (current = ii[_eventPayloads$ii2], current.getAttribute("href") === (null == lanes.href || "" === lanes.href ? null : lanes.href) && current.getAttribute("rel") === (null == lanes.rel ? null : lanes.rel) && current.getAttribute("title") === (null == lanes.title ? null : lanes.title) && current.getAttribute("crossorigin") === (null == lanes.crossOrigin ? null : lanes.crossOrigin)) {
                                  ii.splice(_eventPayloads$ii2, 1);
                                  break b;
                                }
                            }
                            current = flags.createElement(root2);
                            setInitialProperties(current, root2, lanes);
                            flags.head.appendChild(current);
                            break;
                          case "meta":
                            if (ii = getHydratableHoistableCache(
                              "meta",
                              "content",
                              flags
                            ).get(root2 + (lanes.content || ""))) {
                              for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++)
                                if (current = ii[_eventPayloads$ii2], current.getAttribute("content") === (null == lanes.content ? null : "" + lanes.content) && current.getAttribute("name") === (null == lanes.name ? null : lanes.name) && current.getAttribute("property") === (null == lanes.property ? null : lanes.property) && current.getAttribute("http-equiv") === (null == lanes.httpEquiv ? null : lanes.httpEquiv) && current.getAttribute("charset") === (null == lanes.charSet ? null : lanes.charSet)) {
                                  ii.splice(_eventPayloads$ii2, 1);
                                  break b;
                                }
                            }
                            current = flags.createElement(root2);
                            setInitialProperties(current, root2, lanes);
                            flags.head.appendChild(current);
                            break;
                          default:
                            throw Error(formatProdErrorMessage(468, root2));
                        }
                        current[internalInstanceKey] = finishedWork;
                        markNodeAsHoistable(current);
                        root2 = current;
                      }
                      finishedWork.stateNode = root2;
                    }
                  else
                    offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode);
                else
                  finishedWork.stateNode = acquireResource(
                    ii,
                    lanes,
                    finishedWork.memoizedProps
                  );
              else
                flags !== lanes ? (null === flags ? (root2 = current.stateNode, null === root2 || offscreenSubtreeWasHidden || root2.parentNode.removeChild(root2)) : flags.count--, null === lanes ? offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode) : acquireResource(ii, lanes, finishedWork.memoizedProps)) : null === lanes && null !== finishedWork.stateNode && commitHostUpdate(
                  finishedWork,
                  finishedWork.memoizedProps,
                  current.memoizedProps
                );
            break;
          case 27:
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
            null !== current && flags & 4 && commitHostUpdate(
              finishedWork,
              finishedWork.memoizedProps,
              current.memoizedProps
            );
            break;
          case 5:
            ii = offscreenDirectParentIsHidden;
            offscreenDirectParentIsHidden = false;
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            offscreenDirectParentIsHidden = ii;
            commitReconciliationEffects(finishedWork);
            flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
            if (finishedWork.flags & 32) {
              root2 = finishedWork.stateNode;
              try {
                setTextContent(root2, ""), viewTransitionMutationContext = true;
              } catch (error) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error);
              }
            }
            flags & 4 && null != finishedWork.stateNode && (root2 = finishedWork.memoizedProps, commitHostUpdate(
              finishedWork,
              root2,
              null !== current ? current.memoizedProps : root2
            ));
            flags & 1024 && (needsFormReset = true);
            break;
          case 6:
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            if (flags & 4) {
              if (null === finishedWork.stateNode)
                throw Error(formatProdErrorMessage(162));
              root2 = finishedWork.memoizedProps;
              lanes = finishedWork.stateNode;
              try {
                lanes.nodeValue = root2, viewTransitionMutationContext = true;
              } catch (error) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error);
              }
            }
            break;
          case 3:
            viewTransitionMutationContext = false;
            tagCaches = null;
            ii = currentHoistableRoot;
            currentHoistableRoot = getHoistableRoot(root2.containerInfo);
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            currentHoistableRoot = ii;
            commitReconciliationEffects(finishedWork);
            if (flags & 4 && null !== current && current.memoizedState.isDehydrated)
              try {
                retryIfBlockedOn(root2.containerInfo);
              } catch (error) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error);
              }
            needsFormReset && (needsFormReset = false, recursivelyResetForms(finishedWork));
            viewTransitionMutationContext = false;
            break;
          case 4:
            flags = offscreenDirectParentIsHidden;
            offscreenDirectParentIsHidden = offscreenSubtreeIsHidden;
            current = pushMutationContext();
            ii = currentHoistableRoot;
            currentHoistableRoot = getHoistableRoot(
              finishedWork.stateNode.containerInfo
            );
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            currentHoistableRoot = ii;
            viewTransitionMutationContext && inUpdateViewTransition && (rootViewTransitionAffected = true);
            viewTransitionMutationContext = current;
            offscreenDirectParentIsHidden = flags;
            break;
          case 12:
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            break;
          case 31:
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            flags & 4 && (root2 = finishedWork.updateQueue, null !== root2 && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root2)));
            break;
          case 13:
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            finishedWork.child.flags & 8192 && null !== finishedWork.memoizedState !== (null !== current && null !== current.memoizedState) && (globalMostRecentFallbackTime = now());
            flags & 4 && (root2 = finishedWork.updateQueue, null !== root2 && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root2)));
            break;
          case 22:
            ii = null !== finishedWork.memoizedState;
            _eventPayloads$ii2 = null !== current && null !== current.memoizedState;
            var prevOffscreenSubtreeIsHidden = offscreenSubtreeIsHidden, prevOffscreenSubtreeWasHidden = offscreenSubtreeWasHidden, prevOffscreenDirectParentIsHidden$166 = offscreenDirectParentIsHidden;
            offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden || ii;
            offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166 || ii;
            offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden || _eventPayloads$ii2;
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden;
            offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166;
            offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden;
            commitReconciliationEffects(finishedWork);
            flags & 8192 && (root2 = finishedWork.stateNode, root2._visibility = ii ? root2._visibility & -2 : root2._visibility | 1, !ii || null === current || _eventPayloads$ii2 || offscreenSubtreeIsHidden || offscreenSubtreeWasHidden || (root2 = _eventPayloads$ii2 || offscreenSubtreeWasHidden, lanes = offscreenSubtreeIsHidden, current = offscreenSubtreeWasHidden, offscreenSubtreeIsHidden = ii || offscreenSubtreeIsHidden, offscreenSubtreeWasHidden = root2, recursivelyTraverseDisappearLayoutEffects(finishedWork, 2), offscreenSubtreeIsHidden = lanes, offscreenSubtreeWasHidden = current), !ii && offscreenDirectParentIsHidden || hideOrUnhideAllChildren(finishedWork, ii));
            flags & 4 && (root2 = finishedWork.updateQueue, null !== root2 && (lanes = root2.retryQueue, null !== lanes && (root2.retryQueue = null, attachSuspenseRetryListeners(finishedWork, lanes))));
            break;
          case 19:
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            flags & 4 && (root2 = finishedWork.updateQueue, null !== root2 && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root2)));
            break;
          case 30:
            flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
            flags = pushMutationContext();
            ii = inUpdateViewTransition;
            _eventPayloads$ii2 = (lanes & 335544064) === lanes;
            prevOffscreenSubtreeIsHidden = finishedWork.memoizedProps;
            inUpdateViewTransition = _eventPayloads$ii2 && "none" !== getViewTransitionClassName(
              prevOffscreenSubtreeIsHidden.default,
              prevOffscreenSubtreeIsHidden.update
            );
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
            commitReconciliationEffects(finishedWork);
            _eventPayloads$ii2 && null !== current && viewTransitionMutationContext && (finishedWork.flags |= 4);
            inUpdateViewTransition = ii;
            viewTransitionMutationContext = flags;
            break;
          case 21:
            break;
          case 7:
            flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return)), current && null !== current.stateNode && (current.stateNode._fragmentFiber = finishedWork);
          default:
            recursivelyTraverseMutationEffects(root2, finishedWork, lanes), commitReconciliationEffects(finishedWork);
        }
      }
      function commitReconciliationEffects(finishedWork) {
        var flags = finishedWork.flags;
        if (flags & 2) {
          try {
            for (var hostParentFiber, parentFiber = finishedWork.return; null !== parentFiber; ) {
              if (isHostParent(parentFiber)) {
                hostParentFiber = parentFiber;
                break;
              }
              parentFiber = parentFiber.return;
            }
            parentFiber = null;
            for (var parent = finishedWork.return; null !== parent; ) {
              if (isFragmentInstanceParent(parent)) {
                var fragmentInstance = parent.stateNode;
                null === parentFiber ? parentFiber = [fragmentInstance] : parentFiber.push(fragmentInstance);
              }
              if (isFragmentInstanceHostBoundary(parent)) break;
              parent = parent.return;
            }
            var JSCompiler_inline_result = parentFiber;
            if (null == hostParentFiber) throw Error(formatProdErrorMessage(160));
            switch (hostParentFiber.tag) {
              case 27:
                var parent$jscomp$0 = hostParentFiber.stateNode, before = getHostSibling(finishedWork);
                insertOrAppendPlacementNode(
                  finishedWork,
                  before,
                  parent$jscomp$0,
                  JSCompiler_inline_result
                );
                break;
              case 5:
                var parent$149 = hostParentFiber.stateNode;
                hostParentFiber.flags & 32 && (setTextContent(parent$149, ""), hostParentFiber.flags &= -33);
                var before$150 = getHostSibling(finishedWork);
                insertOrAppendPlacementNode(
                  finishedWork,
                  before$150,
                  parent$149,
                  JSCompiler_inline_result
                );
                break;
              case 3:
              case 4:
                var parent$151 = hostParentFiber.stateNode.containerInfo, before$152 = getHostSibling(finishedWork);
                insertOrAppendPlacementNodeIntoContainer(
                  finishedWork,
                  before$152,
                  parent$151,
                  JSCompiler_inline_result
                );
                break;
              default:
                throw Error(formatProdErrorMessage(161));
            }
          } catch (error) {
            captureCommitPhaseError(finishedWork, finishedWork.return, error);
          }
          finishedWork.flags &= -3;
        }
        flags & 4096 && (finishedWork.flags &= -4097);
      }
      function recursivelyResetForms(parentFiber) {
        if (parentFiber.subtreeFlags & 1024)
          for (parentFiber = parentFiber.child; null !== parentFiber; ) {
            var fiber = parentFiber;
            recursivelyResetForms(fiber);
            5 === fiber.tag && fiber.flags & 1024 && (fiber = fiber.stateNode, _enabled = true, fiber.reset(), _enabled = false);
            parentFiber = parentFiber.sibling;
          }
      }
      function recursivelyTraverseAfterMutationEffects(root2, parentFiber) {
        if (parentFiber.subtreeFlags & 9270)
          for (parentFiber = parentFiber.child; null !== parentFiber; )
            commitAfterMutationEffectsOnFiber(parentFiber, root2), parentFiber = parentFiber.sibling;
        else measureNestedViewTransitions(parentFiber, false);
      }
      function commitAfterMutationEffectsOnFiber(finishedWork, root2) {
        var current = finishedWork.alternate;
        if (null === current) commitEnterViewTransitions(finishedWork, false);
        else
          switch (finishedWork.tag) {
            case 3:
              rootViewTransitionNameCanceled = viewTransitionContextChanged = false;
              pushViewTransitionCancelableScope();
              recursivelyTraverseAfterMutationEffects(root2, finishedWork);
              if (!viewTransitionContextChanged && !rootViewTransitionAffected) {
                finishedWork = viewTransitionCancelableChildren;
                if (null !== finishedWork)
                  for (var i = 0; i < finishedWork.length; i += 3) {
                    current = finishedWork[i];
                    var oldName = finishedWork[i + 1];
                    restoreViewTransitionName(current, finishedWork[i + 2]);
                    current = current.ownerDocument.documentElement;
                    null !== current && current.animate(
                      { opacity: [0, 0], pointerEvents: ["none", "none"] },
                      {
                        duration: 0,
                        fill: "forwards",
                        pseudoElement: "::view-transition-group(" + oldName + ")"
                      }
                    );
                  }
                finishedWork = root2.containerInfo;
                finishedWork = 9 === finishedWork.nodeType ? finishedWork.documentElement : finishedWork.ownerDocument.documentElement;
                null !== finishedWork && "" === finishedWork.style.viewTransitionName && (finishedWork.style.viewTransitionName = "none", finishedWork.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(root)"
                  }
                ), finishedWork.animate(
                  { width: [0, 0], height: [0, 0] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition"
                  }
                ));
                rootViewTransitionNameCanceled = true;
              }
              viewTransitionCancelableChildren = null;
              break;
            case 5:
              recursivelyTraverseAfterMutationEffects(root2, finishedWork);
              break;
            case 4:
              i = viewTransitionContextChanged;
              viewTransitionContextChanged = false;
              recursivelyTraverseAfterMutationEffects(root2, finishedWork);
              viewTransitionContextChanged && (rootViewTransitionAffected = true);
              viewTransitionContextChanged = i;
              break;
            case 22:
              null === finishedWork.memoizedState && (null !== current.memoizedState ? commitEnterViewTransitions(finishedWork, false) : recursivelyTraverseAfterMutationEffects(root2, finishedWork));
              break;
            case 30:
              i = viewTransitionContextChanged;
              oldName = pushViewTransitionCancelableScope();
              viewTransitionContextChanged = false;
              recursivelyTraverseAfterMutationEffects(root2, finishedWork);
              viewTransitionContextChanged && (finishedWork.flags |= 4);
              var props = finishedWork.memoizedProps, state = finishedWork.stateNode;
              root2 = getViewTransitionName(props, state);
              state = getViewTransitionName(current.memoizedProps, state);
              var className = getViewTransitionClassName(props.default, props.update);
              "none" === className ? root2 = false : (props = current.memoizedState, current.memoizedState = null, current = finishedWork.child, viewTransitionHostInstanceIdx = 0, root2 = measureViewTransitionHostInstancesRecursive(
                finishedWork,
                current,
                root2,
                state,
                className,
                props,
                true
              ), viewTransitionHostInstanceIdx !== (null === props ? 0 : props.length) && (finishedWork.flags |= 32));
              0 !== (finishedWork.flags & 4) && root2 ? (scheduleViewTransitionEvent(
                finishedWork,
                finishedWork.memoizedProps.onUpdate
              ), viewTransitionCancelableChildren = oldName) : null !== oldName && (oldName.push.apply(oldName, viewTransitionCancelableChildren), viewTransitionCancelableChildren = oldName);
              viewTransitionContextChanged = 0 !== (finishedWork.flags & 32) ? true : i;
              break;
            default:
              recursivelyTraverseAfterMutationEffects(root2, finishedWork);
          }
      }
      function recursivelyTraverseLayoutEffects(root2, parentFiber) {
        if (parentFiber.subtreeFlags & 8772)
          for (parentFiber = parentFiber.child; null !== parentFiber; )
            commitLayoutEffectOnFiber(root2, parentFiber.alternate, parentFiber), parentFiber = parentFiber.sibling;
      }
      function recursivelyTraverseDisappearLayoutEffects(parentFiber, layoutEffectTraversalFlags$jscomp$0) {
        for (parentFiber = parentFiber.child; null !== parentFiber; ) {
          var finishedWork = parentFiber, layoutEffectTraversalFlags = layoutEffectTraversalFlags$jscomp$0;
          switch (finishedWork.tag) {
            case 0:
            case 11:
            case 14:
            case 15:
              commitHookEffectListUnmount(4, finishedWork, finishedWork.return);
              recursivelyTraverseDisappearLayoutEffects(
                finishedWork,
                layoutEffectTraversalFlags
              );
              break;
            case 1:
              safelyDetachRef(finishedWork, finishedWork.return);
              var instance = finishedWork.stateNode;
              "function" === typeof instance.componentWillUnmount && safelyCallComponentWillUnmount(
                finishedWork,
                finishedWork.return,
                instance
              );
              recursivelyTraverseDisappearLayoutEffects(
                finishedWork,
                layoutEffectTraversalFlags
              );
              break;
            case 27:
              0 !== (layoutEffectTraversalFlags & 2) && releaseSingletonInstance(
                finishedWork.stateNode,
                finishedWork.type,
                finishedWork.memoizedProps
              );
            case 5:
              safelyDetachRef(finishedWork, finishedWork.return);
              5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceDeletionEffects(finishedWork);
              recursivelyTraverseDisappearLayoutEffects(
                finishedWork,
                layoutEffectTraversalFlags
              );
              break;
            case 6:
              commitFragmentInstanceDeletionEffects(finishedWork);
              break;
            case 26:
              safelyDetachRef(finishedWork, finishedWork.return);
              instance = finishedWork.stateNode;
              null !== finishedWork.memoizedState || null === instance || offscreenSubtreeWasHidden || instance.parentNode.removeChild(instance);
              recursivelyTraverseDisappearLayoutEffects(
                finishedWork,
                layoutEffectTraversalFlags
              );
              break;
            case 22:
              null === finishedWork.memoizedState && recursivelyTraverseDisappearLayoutEffects(
                finishedWork,
                layoutEffectTraversalFlags
              );
              break;
            case 30:
              safelyDetachRef(finishedWork, finishedWork.return);
              recursivelyTraverseDisappearLayoutEffects(
                finishedWork,
                layoutEffectTraversalFlags
              );
              break;
            case 7:
              safelyDetachRef(finishedWork, finishedWork.return);
            default:
              recursivelyTraverseDisappearLayoutEffects(
                finishedWork,
                layoutEffectTraversalFlags
              );
          }
          parentFiber = parentFiber.sibling;
        }
      }
      function recursivelyTraverseReappearLayoutEffects(finishedRoot$jscomp$0, parentFiber, layoutEffectTraversalFlags) {
        layoutEffectTraversalFlags = 0 !== (parentFiber.subtreeFlags & 8772) ? layoutEffectTraversalFlags : layoutEffectTraversalFlags & -2;
        for (parentFiber = parentFiber.child; null !== parentFiber; ) {
          var current = parentFiber.alternate, finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags, includeWorkInProgressEffects = 0 !== (layoutEffectTraversalFlags & 1);
          switch (finishedWork.tag) {
            case 0:
            case 11:
            case 15:
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              commitHookEffectListMount(4, finishedWork);
              break;
            case 1:
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              current = finishedWork;
              finishedRoot = current.stateNode;
              if ("function" === typeof finishedRoot.componentDidMount)
                try {
                  finishedRoot.componentDidMount();
                } catch (error) {
                  captureCommitPhaseError(current, current.return, error);
                }
              current = finishedWork;
              finishedRoot = current.updateQueue;
              if (null !== finishedRoot) {
                var instance = current.stateNode;
                try {
                  var hiddenCallbacks = finishedRoot.shared.hiddenCallbacks;
                  if (null !== hiddenCallbacks)
                    for (finishedRoot.shared.hiddenCallbacks = null, finishedRoot = 0; finishedRoot < hiddenCallbacks.length; finishedRoot++)
                      callCallback(hiddenCallbacks[finishedRoot], instance);
                } catch (error) {
                  captureCommitPhaseError(current, current.return, error);
                }
              }
              includeWorkInProgressEffects && flags & 64 && commitClassCallbacks(finishedWork);
              safelyAttachRef(finishedWork, finishedWork.return);
              break;
            case 27:
              0 !== (layoutEffectTraversalFlags & 2) && commitHostSingletonAcquisition(finishedWork);
            case 5:
              5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceInsertionEffects(finishedWork);
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
              safelyAttachRef(finishedWork, finishedWork.return);
              break;
            case 6:
              commitFragmentInstanceInsertionEffects(finishedWork);
              break;
            case 26:
              instance = finishedWork.stateNode;
              null !== finishedWork.memoizedState || null === instance || offscreenSubtreeIsHidden || mountHoistable(
                getHoistableRoot(instance.ownerDocument),
                finishedWork.type,
                instance
              );
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
              safelyAttachRef(finishedWork, finishedWork.return);
              break;
            case 12:
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              break;
            case 31:
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              includeWorkInProgressEffects && flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
              break;
            case 13:
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              includeWorkInProgressEffects && flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
              break;
            case 22:
              null === finishedWork.memoizedState && recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              safelyAttachRef(finishedWork, finishedWork.return);
              break;
            case 30:
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
              safelyAttachRef(finishedWork, finishedWork.return);
              break;
            case 7:
              safelyAttachRef(finishedWork, finishedWork.return);
            default:
              recursivelyTraverseReappearLayoutEffects(
                finishedRoot,
                finishedWork,
                layoutEffectTraversalFlags
              );
          }
          parentFiber = parentFiber.sibling;
        }
      }
      function commitOffscreenPassiveMountEffects(current, finishedWork) {
        var previousCache = null;
        null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (previousCache = current.memoizedState.cachePool.pool);
        current = null;
        null !== finishedWork.memoizedState && null !== finishedWork.memoizedState.cachePool && (current = finishedWork.memoizedState.cachePool.pool);
        current !== previousCache && (null != current && current.refCount++, null != previousCache && releaseCache(previousCache));
      }
      function commitCachePassiveMountEffect(current, finishedWork) {
        current = null;
        null !== finishedWork.alternate && (current = finishedWork.alternate.memoizedState.cache);
        finishedWork = finishedWork.memoizedState.cache;
        finishedWork !== current && (finishedWork.refCount++, null != current && releaseCache(current));
      }
      function recursivelyTraversePassiveMountEffects(root2, parentFiber, committedLanes, committedTransitions) {
        var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
        if (parentFiber.subtreeFlags & (isViewTransitionEligible ? 10262 : 10256))
          for (parentFiber = parentFiber.child; null !== parentFiber; )
            commitPassiveMountOnFiber(
              root2,
              parentFiber,
              committedLanes,
              committedTransitions
            ), parentFiber = parentFiber.sibling;
        else isViewTransitionEligible && restoreNestedViewTransitions(parentFiber);
      }
      function commitPassiveMountOnFiber(finishedRoot, finishedWork, committedLanes, committedTransitions) {
        var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
        isViewTransitionEligible && null === finishedWork.alternate && null !== finishedWork.return && null !== finishedWork.return.alternate && restoreEnterOrExitViewTransitions(finishedWork);
        var flags = finishedWork.flags;
        switch (finishedWork.tag) {
          case 0:
          case 11:
          case 15:
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
            flags & 2048 && commitHookEffectListMount(9, finishedWork);
            break;
          case 1:
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
            break;
          case 3:
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
            isViewTransitionEligible && rootViewTransitionNameCanceled && (finishedRoot = finishedRoot.containerInfo, finishedRoot = 9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot, "root" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""), finishedRoot = finishedRoot.ownerDocument.documentElement, null !== finishedRoot && "none" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""));
            flags & 2048 && (flags = null, null !== finishedWork.alternate && (flags = finishedWork.alternate.memoizedState.cache), finishedWork = finishedWork.memoizedState.cache, finishedWork !== flags && (finishedWork.refCount++, null != flags && releaseCache(flags)));
            break;
          case 12:
            if (flags & 2048) {
              recursivelyTraversePassiveMountEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions
              );
              flags = finishedWork.stateNode;
              try {
                var _finishedWork$memoize2 = finishedWork.memoizedProps, id = _finishedWork$memoize2.id, onPostCommit = _finishedWork$memoize2.onPostCommit;
                "function" === typeof onPostCommit && onPostCommit(
                  id,
                  null === finishedWork.alternate ? "mount" : "update",
                  flags.passiveEffectDuration,
                  -0
                );
              } catch (error) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error);
              }
            } else
              recursivelyTraversePassiveMountEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions
              );
            break;
          case 31:
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
            break;
          case 13:
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
            break;
          case 23:
            break;
          case 22:
            _finishedWork$memoize2 = finishedWork.stateNode;
            id = finishedWork.alternate;
            null !== finishedWork.memoizedState ? (isViewTransitionEligible && null !== id && null === id.memoizedState && restoreEnterOrExitViewTransitions(id), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            ) : recursivelyTraverseAtomicPassiveEffects(
              finishedRoot,
              finishedWork
            )) : (isViewTransitionEligible && null !== id && null !== id.memoizedState && restoreEnterOrExitViewTransitions(finishedWork), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            ) : (_finishedWork$memoize2._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions,
              0 !== (finishedWork.subtreeFlags & 10256) || false
            )));
            flags & 2048 && commitOffscreenPassiveMountEffects(id, finishedWork);
            break;
          case 24:
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
            flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
            break;
          case 30:
            isViewTransitionEligible && (flags = finishedWork.alternate, null !== flags && (restoreViewTransitionOnHostInstances(flags.child, true), restoreViewTransitionOnHostInstances(finishedWork.child, true)));
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
            break;
          default:
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
        }
      }
      function recursivelyTraverseReconnectPassiveEffects(finishedRoot$jscomp$0, parentFiber, committedLanes$jscomp$0, committedTransitions$jscomp$0, includeWorkInProgressEffects) {
        includeWorkInProgressEffects = includeWorkInProgressEffects && (0 !== (parentFiber.subtreeFlags & 10256) || false);
        for (parentFiber = parentFiber.child; null !== parentFiber; ) {
          var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, committedLanes = committedLanes$jscomp$0, committedTransitions = committedTransitions$jscomp$0, flags = finishedWork.flags;
          switch (finishedWork.tag) {
            case 0:
            case 11:
            case 15:
              recursivelyTraverseReconnectPassiveEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions,
                includeWorkInProgressEffects
              );
              commitHookEffectListMount(8, finishedWork);
              break;
            case 23:
              break;
            case 22:
              var instance = finishedWork.stateNode;
              null !== finishedWork.memoizedState ? instance._visibility & 2 ? recursivelyTraverseReconnectPassiveEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions,
                includeWorkInProgressEffects
              ) : recursivelyTraverseAtomicPassiveEffects(
                finishedRoot,
                finishedWork
              ) : (instance._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions,
                includeWorkInProgressEffects
              ));
              includeWorkInProgressEffects && flags & 2048 && commitOffscreenPassiveMountEffects(
                finishedWork.alternate,
                finishedWork
              );
              break;
            case 24:
              recursivelyTraverseReconnectPassiveEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions,
                includeWorkInProgressEffects
              );
              includeWorkInProgressEffects && flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
              break;
            default:
              recursivelyTraverseReconnectPassiveEffects(
                finishedRoot,
                finishedWork,
                committedLanes,
                committedTransitions,
                includeWorkInProgressEffects
              );
          }
          parentFiber = parentFiber.sibling;
        }
      }
      function recursivelyTraverseAtomicPassiveEffects(finishedRoot$jscomp$0, parentFiber) {
        if (parentFiber.subtreeFlags & 10256)
          for (parentFiber = parentFiber.child; null !== parentFiber; ) {
            var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags;
            switch (finishedWork.tag) {
              case 22:
                recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
                flags & 2048 && commitOffscreenPassiveMountEffects(
                  finishedWork.alternate,
                  finishedWork
                );
                break;
              case 24:
                recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
                flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
                break;
              default:
                recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
            }
            parentFiber = parentFiber.sibling;
          }
      }
      var suspenseyCommitFlag = 8192;
      function recursivelyAccumulateSuspenseyCommit(parentFiber, committedLanes, suspendedState) {
        if (parentFiber.subtreeFlags & suspenseyCommitFlag)
          for (parentFiber = parentFiber.child; null !== parentFiber; )
            accumulateSuspenseyCommitOnFiber(
              parentFiber,
              committedLanes,
              suspendedState
            ), parentFiber = parentFiber.sibling;
      }
      function accumulateSuspenseyCommitOnFiber(fiber, committedLanes, suspendedState) {
        switch (fiber.tag) {
          case 26:
            recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            );
            fiber.flags & suspenseyCommitFlag && (null !== fiber.memoizedState ? suspendResource(
              suspendedState,
              currentHoistableRoot,
              fiber.memoizedState,
              fiber.memoizedProps
            ) : (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber)));
            break;
          case 5:
            recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            );
            fiber.flags & suspenseyCommitFlag && (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber));
            break;
          case 3:
          case 4:
            var previousHoistableRoot = currentHoistableRoot;
            currentHoistableRoot = getHoistableRoot(fiber.stateNode.containerInfo);
            recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            );
            currentHoistableRoot = previousHoistableRoot;
            break;
          case 22:
            null === fiber.memoizedState && (previousHoistableRoot = fiber.alternate, null !== previousHoistableRoot && null !== previousHoistableRoot.memoizedState ? (previousHoistableRoot = suspenseyCommitFlag, suspenseyCommitFlag = 16777216, recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            ), suspenseyCommitFlag = previousHoistableRoot) : recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            ));
            break;
          case 30:
            if (0 !== (fiber.flags & suspenseyCommitFlag) && (previousHoistableRoot = fiber.memoizedProps.name, null != previousHoistableRoot && "auto" !== previousHoistableRoot)) {
              var state = fiber.stateNode;
              state.paired = null;
              null === appearingViewTransitions && (appearingViewTransitions = /* @__PURE__ */ new Map());
              appearingViewTransitions.set(previousHoistableRoot, state);
            }
            recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            );
            break;
          default:
            recursivelyAccumulateSuspenseyCommit(
              fiber,
              committedLanes,
              suspendedState
            );
        }
      }
      function detachAlternateSiblings(parentFiber) {
        var previousFiber = parentFiber.alternate;
        if (null !== previousFiber && (parentFiber = previousFiber.child, null !== parentFiber)) {
          previousFiber.child = null;
          do
            previousFiber = parentFiber.sibling, parentFiber.sibling = null, parentFiber = previousFiber;
          while (null !== parentFiber);
        }
      }
      function recursivelyTraversePassiveUnmountEffects(parentFiber) {
        var deletions = parentFiber.deletions;
        if (0 !== (parentFiber.flags & 16)) {
          if (null !== deletions)
            for (var i = 0; i < deletions.length; i++) {
              var childToDelete = deletions[i];
              nextEffect = childToDelete;
              commitPassiveUnmountEffectsInsideOfDeletedTree_begin(
                childToDelete,
                parentFiber
              );
            }
          detachAlternateSiblings(parentFiber);
        }
        if (parentFiber.subtreeFlags & 10256)
          for (parentFiber = parentFiber.child; null !== parentFiber; )
            commitPassiveUnmountOnFiber(parentFiber), parentFiber = parentFiber.sibling;
      }
      function commitPassiveUnmountOnFiber(finishedWork) {
        switch (finishedWork.tag) {
          case 0:
          case 11:
          case 15:
            recursivelyTraversePassiveUnmountEffects(finishedWork);
            finishedWork.flags & 2048 && commitHookEffectListUnmount(9, finishedWork, finishedWork.return);
            break;
          case 3:
            recursivelyTraversePassiveUnmountEffects(finishedWork);
            break;
          case 12:
            recursivelyTraversePassiveUnmountEffects(finishedWork);
            break;
          case 22:
            var instance = finishedWork.stateNode;
            null !== finishedWork.memoizedState && instance._visibility & 2 && (null === finishedWork.return || 13 !== finishedWork.return.tag) ? (instance._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(finishedWork)) : recursivelyTraversePassiveUnmountEffects(finishedWork);
            break;
          default:
            recursivelyTraversePassiveUnmountEffects(finishedWork);
        }
      }
      function recursivelyTraverseDisconnectPassiveEffects(parentFiber) {
        var deletions = parentFiber.deletions;
        if (0 !== (parentFiber.flags & 16)) {
          if (null !== deletions)
            for (var i = 0; i < deletions.length; i++) {
              var childToDelete = deletions[i];
              nextEffect = childToDelete;
              commitPassiveUnmountEffectsInsideOfDeletedTree_begin(
                childToDelete,
                parentFiber
              );
            }
          detachAlternateSiblings(parentFiber);
        }
        for (parentFiber = parentFiber.child; null !== parentFiber; ) {
          deletions = parentFiber;
          switch (deletions.tag) {
            case 0:
            case 11:
            case 15:
              commitHookEffectListUnmount(8, deletions, deletions.return);
              recursivelyTraverseDisconnectPassiveEffects(deletions);
              break;
            case 22:
              i = deletions.stateNode;
              i._visibility & 2 && (i._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(deletions));
              break;
            default:
              recursivelyTraverseDisconnectPassiveEffects(deletions);
          }
          parentFiber = parentFiber.sibling;
        }
      }
      function commitPassiveUnmountEffectsInsideOfDeletedTree_begin(deletedSubtreeRoot, nearestMountedAncestor) {
        for (; null !== nextEffect; ) {
          var fiber = nextEffect;
          switch (fiber.tag) {
            case 0:
            case 11:
            case 15:
              commitHookEffectListUnmount(8, fiber, nearestMountedAncestor);
              break;
            case 23:
            case 22:
              if (null !== fiber.memoizedState && null !== fiber.memoizedState.cachePool) {
                var cache = fiber.memoizedState.cachePool.pool;
                null != cache && cache.refCount++;
              }
              break;
            case 24:
              releaseCache(fiber.memoizedState.cache);
          }
          cache = fiber.child;
          if (null !== cache) cache.return = fiber, nextEffect = cache;
          else
            a: for (fiber = deletedSubtreeRoot; null !== nextEffect; ) {
              cache = nextEffect;
              var sibling = cache.sibling, returnFiber = cache.return;
              detachFiberAfterEffects(cache);
              if (cache === fiber) {
                nextEffect = null;
                break a;
              }
              if (null !== sibling) {
                sibling.return = returnFiber;
                nextEffect = sibling;
                break a;
              }
              nextEffect = returnFiber;
            }
        }
      }
      var DefaultAsyncDispatcher = {
        getCacheForType: function(resourceType) {
          var cache = readContext(CacheContext), cacheForType = cache.data.get(resourceType);
          void 0 === cacheForType && (cacheForType = resourceType(), cache.data.set(resourceType, cacheForType));
          return cacheForType;
        },
        cacheSignal: function() {
          return readContext(CacheContext).controller.signal;
        }
      };
      var PossiblyWeakMap = "function" === typeof WeakMap ? WeakMap : Map;
      var executionContext = 0;
      var workInProgressRoot = null;
      var workInProgress = null;
      var workInProgressRootRenderLanes = 0;
      var workInProgressSuspendedReason = 0;
      var workInProgressThrownValue = null;
      var workInProgressRootDidSkipSuspendedSiblings = false;
      var workInProgressRootIsPrerendering = false;
      var workInProgressRootDidAttachPingListener = false;
      var entangledRenderLanes = 0;
      var workInProgressRootExitStatus = 0;
      var workInProgressRootSkippedLanes = 0;
      var workInProgressRootInterleavedUpdatedLanes = 0;
      var workInProgressRootPingedLanes = 0;
      var workInProgressDeferredLane = 0;
      var workInProgressSuspendedRetryLanes = 0;
      var workInProgressRootConcurrentErrors = null;
      var workInProgressRootRecoverableErrors = null;
      var workInProgressRootDidIncludeRecursiveRenderUpdate = false;
      var globalMostRecentFallbackTime = 0;
      var globalMostRecentTransitionTime = 0;
      var workInProgressRootRenderTargetTime = Infinity;
      var workInProgressTransitions = null;
      var legacyErrorBoundariesThatAlreadyFailed = null;
      var pendingEffectsStatus = 0;
      var pendingEffectsRoot = null;
      var pendingFinishedWork = null;
      var pendingEffectsLanes = 0;
      var pendingEffectsRemainingLanes = 0;
      var pendingPassiveTransitions = null;
      var pendingRecoverableErrors = null;
      var pendingViewTransition = null;
      var pendingViewTransitionEvents = null;
      var pendingTransitionTypes = null;
      var nestedUpdateCount = 0;
      var rootWithNestedUpdates = null;
      function requestUpdateLane() {
        return 0 !== (executionContext & 2) && 0 !== workInProgressRootRenderLanes ? workInProgressRootRenderLanes & -workInProgressRootRenderLanes : null !== ReactSharedInternals.T ? requestTransitionLane() : resolveUpdatePriority();
      }
      function requestDeferredLane() {
        if (0 === workInProgressDeferredLane)
          if (0 === (workInProgressRootRenderLanes & 536870912) || isHydrating) {
            var lane = nextTransitionDeferredLane;
            nextTransitionDeferredLane <<= 1;
            0 === (nextTransitionDeferredLane & 3932160) && (nextTransitionDeferredLane = 262144);
            workInProgressDeferredLane = lane;
          } else workInProgressDeferredLane = 536870912;
        lane = suspenseHandlerStackCursor.current;
        null !== lane && (lane.flags |= 32);
        return workInProgressDeferredLane;
      }
      function scheduleViewTransitionEvent(fiber, callback) {
        if (null != callback) {
          var state = fiber.stateNode, instance = state.ref;
          null === instance && (instance = state.ref = createViewTransitionInstance(
            getViewTransitionName(fiber.memoizedProps, state)
          ));
          null === pendingViewTransitionEvents && (pendingViewTransitionEvents = []);
          pendingViewTransitionEvents.push(callback.bind(null, instance));
        }
      }
      function scheduleUpdateOnFiber(root2, fiber, lane) {
        if (root2 === workInProgressRoot && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root2.cancelPendingCommit)
          prepareFreshStack(root2, 0), markRootSuspended(
            root2,
            workInProgressRootRenderLanes,
            workInProgressDeferredLane,
            false
          );
        markRootUpdated$1(root2, lane);
        if (0 === (executionContext & 2) || root2 !== workInProgressRoot)
          root2 === workInProgressRoot && (0 === (executionContext & 2) && (workInProgressRootInterleavedUpdatedLanes |= lane), 4 === workInProgressRootExitStatus && markRootSuspended(
            root2,
            workInProgressRootRenderLanes,
            workInProgressDeferredLane,
            false
          )), ensureRootIsScheduled(root2);
      }
      function performWorkOnRoot(root$jscomp$0, lanes, forceSync) {
        if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
        var shouldTimeSlice = !forceSync && 0 === (lanes & 127) && 0 === (lanes & root$jscomp$0.expiredLanes) || checkIfRootIsPrerendering(root$jscomp$0, lanes), exitStatus = shouldTimeSlice ? renderRootConcurrent(root$jscomp$0, lanes) : renderRootSync(root$jscomp$0, lanes, true), renderWasConcurrent = shouldTimeSlice;
        do {
          if (0 === exitStatus) {
            workInProgressRootIsPrerendering && !shouldTimeSlice && markRootSuspended(root$jscomp$0, lanes, 0, false);
            break;
          } else {
            forceSync = root$jscomp$0.current.alternate;
            if (renderWasConcurrent && !isRenderConsistentWithExternalStores(forceSync)) {
              exitStatus = renderRootSync(root$jscomp$0, lanes, false);
              renderWasConcurrent = false;
              continue;
            }
            if (2 === exitStatus) {
              renderWasConcurrent = lanes;
              if (root$jscomp$0.errorRecoveryDisabledLanes & renderWasConcurrent)
                var JSCompiler_inline_result = 0;
              else
                JSCompiler_inline_result = root$jscomp$0.pendingLanes & -536870913, JSCompiler_inline_result = 0 !== JSCompiler_inline_result ? JSCompiler_inline_result : JSCompiler_inline_result & 536870912 ? 536870912 : 0;
              if (0 !== JSCompiler_inline_result) {
                lanes = JSCompiler_inline_result;
                a: {
                  var root2 = root$jscomp$0;
                  exitStatus = workInProgressRootConcurrentErrors;
                  var wasRootDehydrated = root2.current.memoizedState.isDehydrated;
                  wasRootDehydrated && (prepareFreshStack(root2, JSCompiler_inline_result).flags |= 256);
                  JSCompiler_inline_result = renderRootSync(
                    root2,
                    JSCompiler_inline_result,
                    false
                  );
                  if (2 !== JSCompiler_inline_result && 6 !== JSCompiler_inline_result) {
                    if (workInProgressRootDidAttachPingListener && !wasRootDehydrated) {
                      root2.errorRecoveryDisabledLanes |= renderWasConcurrent;
                      workInProgressRootInterleavedUpdatedLanes |= renderWasConcurrent;
                      exitStatus = 4;
                      break a;
                    }
                    renderWasConcurrent = workInProgressRootRecoverableErrors;
                    workInProgressRootRecoverableErrors = exitStatus;
                    null !== renderWasConcurrent && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = renderWasConcurrent : workInProgressRootRecoverableErrors.push.apply(
                      workInProgressRootRecoverableErrors,
                      renderWasConcurrent
                    ));
                  }
                  exitStatus = JSCompiler_inline_result;
                }
                renderWasConcurrent = false;
                if (2 !== exitStatus) continue;
              }
            }
            if (1 === exitStatus) {
              prepareFreshStack(root$jscomp$0, 0);
              markRootSuspended(root$jscomp$0, lanes, 0, true);
              break;
            }
            a: {
              shouldTimeSlice = root$jscomp$0;
              renderWasConcurrent = exitStatus;
              switch (renderWasConcurrent) {
                case 0:
                case 1:
                  throw Error(formatProdErrorMessage(345));
                case 4:
                  if ((lanes & 4194048) !== lanes && (lanes & 62914560) !== lanes)
                    break;
                case 6:
                  markRootSuspended(
                    shouldTimeSlice,
                    lanes,
                    workInProgressDeferredLane,
                    !workInProgressRootDidSkipSuspendedSiblings
                  );
                  break a;
                case 2:
                  workInProgressRootRecoverableErrors = null;
                  break;
                case 3:
                case 5:
                  break;
                default:
                  throw Error(formatProdErrorMessage(329));
              }
              if ((lanes & 62914560) === lanes && (exitStatus = globalMostRecentFallbackTime + 300 - now(), 10 < exitStatus)) {
                markRootSuspended(
                  shouldTimeSlice,
                  lanes,
                  workInProgressDeferredLane,
                  !workInProgressRootDidSkipSuspendedSiblings
                );
                if (0 !== getNextLanes(shouldTimeSlice, 0, true)) break a;
                pendingEffectsLanes = lanes;
                shouldTimeSlice.timeoutHandle = scheduleTimeout(
                  completeRootWhenReady.bind(
                    null,
                    shouldTimeSlice,
                    forceSync,
                    workInProgressRootRecoverableErrors,
                    workInProgressTransitions,
                    workInProgressRootDidIncludeRecursiveRenderUpdate,
                    lanes,
                    workInProgressDeferredLane,
                    workInProgressRootInterleavedUpdatedLanes,
                    workInProgressSuspendedRetryLanes,
                    workInProgressRootDidSkipSuspendedSiblings,
                    renderWasConcurrent,
                    "Throttled",
                    -0,
                    0
                  ),
                  exitStatus
                );
                break a;
              }
              completeRootWhenReady(
                shouldTimeSlice,
                forceSync,
                workInProgressRootRecoverableErrors,
                workInProgressTransitions,
                workInProgressRootDidIncludeRecursiveRenderUpdate,
                lanes,
                workInProgressDeferredLane,
                workInProgressRootInterleavedUpdatedLanes,
                workInProgressSuspendedRetryLanes,
                workInProgressRootDidSkipSuspendedSiblings,
                renderWasConcurrent,
                null,
                -0,
                0
              );
            }
          }
          break;
        } while (1);
        ensureRootIsScheduled(root$jscomp$0);
      }
      function completeRootWhenReady(root2, finishedWork, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, completedRenderStartTime, completedRenderEndTime) {
        root2.timeoutHandle = -1;
        var subtreeFlags = finishedWork.subtreeFlags, isViewTransitionEligible = (lanes & 335544064) === lanes;
        suspendedCommitReason = null;
        if (isViewTransitionEligible || subtreeFlags & 8192 || 16785408 === (subtreeFlags & 16785408)) {
          if (suspendedCommitReason = {
            stylesheets: null,
            count: 0,
            imgCount: 0,
            imgBytes: 0,
            suspenseyImages: [],
            waitingForImages: true,
            waitingForViewTransition: false,
            unsuspend: noop$1
          }, appearingViewTransitions = null, accumulateSuspenseyCommitOnFiber(
            finishedWork,
            lanes,
            suspendedCommitReason
          ), isViewTransitionEligible && (subtreeFlags = suspendedCommitReason, isViewTransitionEligible = root2.containerInfo, isViewTransitionEligible = (9 === isViewTransitionEligible.nodeType ? isViewTransitionEligible : isViewTransitionEligible.ownerDocument).__reactViewTransition, null != isViewTransitionEligible && (subtreeFlags.count++, subtreeFlags.waitingForViewTransition = true, subtreeFlags = onUnsuspend.bind(subtreeFlags), isViewTransitionEligible.finished.then(subtreeFlags, subtreeFlags))), subtreeFlags = (lanes & 62914560) === lanes ? globalMostRecentFallbackTime - now() : (lanes & 4194048) === lanes ? globalMostRecentTransitionTime - now() : 0, subtreeFlags = waitForCommitToBeReady(
            suspendedCommitReason,
            subtreeFlags
          ), null !== subtreeFlags) {
            pendingEffectsLanes = lanes;
            root2.cancelPendingCommit = subtreeFlags(
              completeRoot.bind(
                null,
                root2,
                finishedWork,
                lanes,
                recoverableErrors,
                transitions,
                didIncludeRenderPhaseUpdate,
                spawnedLane,
                updatedLanes,
                suspendedRetryLanes,
                didSkipSuspendedSiblings,
                exitStatus,
                suspendedCommitReason,
                null,
                completedRenderStartTime,
                completedRenderEndTime
              )
            );
            markRootSuspended(root2, lanes, spawnedLane, !didSkipSuspendedSiblings);
            return;
          }
        }
        completeRoot(
          root2,
          finishedWork,
          lanes,
          recoverableErrors,
          transitions,
          didIncludeRenderPhaseUpdate,
          spawnedLane,
          updatedLanes,
          suspendedRetryLanes,
          didSkipSuspendedSiblings,
          exitStatus,
          suspendedCommitReason
        );
      }
      function isRenderConsistentWithExternalStores(finishedWork) {
        for (var node = finishedWork; ; ) {
          var tag = node.tag;
          if ((0 === tag || 11 === tag || 15 === tag) && node.flags & 16384 && (tag = node.updateQueue, null !== tag && (tag = tag.stores, null !== tag)))
            for (var i = 0; i < tag.length; i++) {
              var check = tag[i], getSnapshot = check.getSnapshot;
              check = check.value;
              try {
                if (!objectIs(getSnapshot(), check)) return false;
              } catch (error) {
                return false;
              }
            }
          tag = node.child;
          if (node.subtreeFlags & 16384 && null !== tag)
            tag.return = node, node = tag;
          else {
            if (node === finishedWork) break;
            for (; null === node.sibling; ) {
              if (null === node.return || node.return === finishedWork) return true;
              node = node.return;
            }
            node.sibling.return = node.return;
            node = node.sibling;
          }
        }
        return true;
      }
      function markRootSuspended(root2, suspendedLanes, spawnedLane, didAttemptEntireTree) {
        suspendedLanes = getEntangledLanes(root2, suspendedLanes);
        suspendedLanes &= ~workInProgressRootPingedLanes;
        suspendedLanes &= ~workInProgressRootInterleavedUpdatedLanes;
        root2.suspendedLanes |= suspendedLanes;
        root2.pingedLanes &= ~suspendedLanes;
        didAttemptEntireTree && (root2.warmLanes |= suspendedLanes);
        didAttemptEntireTree = root2.expirationTimes;
        for (var lanes = suspendedLanes; 0 < lanes; ) {
          var index$6 = 31 - clz32(lanes), lane = 1 << index$6;
          didAttemptEntireTree[index$6] = -1;
          lanes &= ~lane;
        }
        0 !== spawnedLane && markSpawnedDeferredLane(root2, spawnedLane, suspendedLanes);
      }
      function flushSyncWork$1() {
        return 0 === (executionContext & 6) ? (flushSyncWorkAcrossRoots_impl(0, false), false) : true;
      }
      function resetWorkInProgressStack() {
        if (null !== workInProgress) {
          if (0 === workInProgressSuspendedReason)
            var interruptedWork = workInProgress.return;
          else
            interruptedWork = workInProgress, lastContextDependency = currentlyRenderingFiber$1 = null, resetHooksOnUnwind(interruptedWork), thenableState$1 = null, thenableIndexCounter$1 = 0, interruptedWork = workInProgress;
          for (; null !== interruptedWork; )
            unwindInterruptedWork(interruptedWork.alternate, interruptedWork), interruptedWork = interruptedWork.return;
          workInProgress = null;
        }
      }
      function prepareFreshStack(root2, lanes) {
        var timeoutHandle = root2.timeoutHandle;
        -1 !== timeoutHandle && (root2.timeoutHandle = -1, cancelTimeout(timeoutHandle));
        timeoutHandle = root2.cancelPendingCommit;
        null !== timeoutHandle && (root2.cancelPendingCommit = null, timeoutHandle());
        pendingEffectsLanes = 0;
        resetWorkInProgressStack();
        workInProgressRoot = root2;
        workInProgress = timeoutHandle = createWorkInProgress(root2.current, null);
        workInProgressRootRenderLanes = lanes;
        workInProgressSuspendedReason = 0;
        workInProgressThrownValue = null;
        workInProgressRootDidSkipSuspendedSiblings = false;
        workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root2, lanes);
        workInProgressRootDidAttachPingListener = false;
        workInProgressSuspendedRetryLanes = workInProgressDeferredLane = workInProgressRootPingedLanes = workInProgressRootInterleavedUpdatedLanes = workInProgressRootSkippedLanes = workInProgressRootExitStatus = 0;
        workInProgressRootRecoverableErrors = workInProgressRootConcurrentErrors = null;
        workInProgressRootDidIncludeRecursiveRenderUpdate = false;
        entangledRenderLanes = getEntangledLanes(root2, lanes);
        finishQueueingConcurrentUpdates();
        return timeoutHandle;
      }
      function handleThrow(root2, thrownValue) {
        currentlyRenderingFiber = null;
        ReactSharedInternals.H = ContextOnlyDispatcher;
        thrownValue === SuspenseException || thrownValue === SuspenseActionException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 3) : thrownValue === SuspenseyCommitException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 4) : workInProgressSuspendedReason = thrownValue === SelectiveHydrationException ? 8 : null !== thrownValue && "object" === typeof thrownValue && "function" === typeof thrownValue.then ? 6 : 1;
        workInProgressThrownValue = thrownValue;
        null === workInProgress && (workInProgressRootExitStatus = 1, logUncaughtError(
          root2,
          createCapturedValueAtFiber(thrownValue, root2.current)
        ));
      }
      function shouldRemainOnPreviousScreen() {
        var handler = suspenseHandlerStackCursor.current;
        return null === handler ? true : (workInProgressRootRenderLanes & 4194048) === workInProgressRootRenderLanes ? null === shellBoundary ? true : false : (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes || 0 !== (workInProgressRootRenderLanes & 536870912) ? handler === shellBoundary : false;
      }
      function pushDispatcher() {
        var prevDispatcher = ReactSharedInternals.H;
        ReactSharedInternals.H = ContextOnlyDispatcher;
        return null === prevDispatcher ? ContextOnlyDispatcher : prevDispatcher;
      }
      function pushAsyncDispatcher() {
        var prevAsyncDispatcher = ReactSharedInternals.A;
        ReactSharedInternals.A = DefaultAsyncDispatcher;
        return prevAsyncDispatcher;
      }
      function renderDidSuspendDelayIfPossible() {
        workInProgressRootExitStatus = 4;
        workInProgressRootDidSkipSuspendedSiblings || (workInProgressRootRenderLanes & 4194048) !== workInProgressRootRenderLanes && null !== suspenseHandlerStackCursor.current || (workInProgressRootIsPrerendering = true);
        0 === (workInProgressRootSkippedLanes & 134217727) && 0 === (workInProgressRootInterleavedUpdatedLanes & 134217727) || null === workInProgressRoot || markRootSuspended(
          workInProgressRoot,
          workInProgressRootRenderLanes,
          workInProgressDeferredLane,
          false
        );
      }
      function renderRootSync(root2, lanes, shouldYieldForPrerendering) {
        var prevExecutionContext = executionContext;
        executionContext |= 2;
        var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
        if (workInProgressRoot !== root2 || workInProgressRootRenderLanes !== lanes)
          workInProgressTransitions = null, prepareFreshStack(root2, lanes);
        lanes = false;
        var exitStatus = workInProgressRootExitStatus;
        a: do
          try {
            if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
              var unitOfWork = workInProgress, thrownValue = workInProgressThrownValue;
              switch (workInProgressSuspendedReason) {
                case 8:
                  resetWorkInProgressStack();
                  exitStatus = 6;
                  break a;
                case 3:
                case 2:
                case 9:
                case 6:
                  null === suspenseHandlerStackCursor.current && (lanes = true);
                  var reason = workInProgressSuspendedReason;
                  workInProgressSuspendedReason = 0;
                  workInProgressThrownValue = null;
                  throwAndUnwindWorkLoop(root2, unitOfWork, thrownValue, reason);
                  if (shouldYieldForPrerendering && workInProgressRootIsPrerendering) {
                    exitStatus = 0;
                    break a;
                  }
                  break;
                default:
                  reason = workInProgressSuspendedReason, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root2, unitOfWork, thrownValue, reason);
              }
            }
            workLoopSync();
            exitStatus = workInProgressRootExitStatus;
            break;
          } catch (thrownValue$184) {
            handleThrow(root2, thrownValue$184);
          }
        while (1);
        lanes && root2.shellSuspendCounter++;
        lastContextDependency = currentlyRenderingFiber$1 = null;
        executionContext = prevExecutionContext;
        ReactSharedInternals.H = prevDispatcher;
        ReactSharedInternals.A = prevAsyncDispatcher;
        null === workInProgress && (workInProgressRoot = null, workInProgressRootRenderLanes = 0, finishQueueingConcurrentUpdates());
        return exitStatus;
      }
      function workLoopSync() {
        for (; null !== workInProgress; ) performUnitOfWork(workInProgress);
      }
      function renderRootConcurrent(root2, lanes) {
        var prevExecutionContext = executionContext;
        executionContext |= 2;
        var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
        workInProgressRoot !== root2 || workInProgressRootRenderLanes !== lanes ? (workInProgressTransitions = null, workInProgressRootRenderTargetTime = now() + 500, prepareFreshStack(root2, lanes)) : workInProgressRootIsPrerendering = checkIfRootIsPrerendering(
          root2,
          lanes
        );
        a: do
          try {
            if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
              lanes = workInProgress;
              var thrownValue = workInProgressThrownValue;
              b: switch (workInProgressSuspendedReason) {
                case 1:
                  workInProgressSuspendedReason = 0;
                  workInProgressThrownValue = null;
                  throwAndUnwindWorkLoop(root2, lanes, thrownValue, 1);
                  break;
                case 2:
                case 9:
                  if (isThenableResolved(thrownValue)) {
                    workInProgressSuspendedReason = 0;
                    workInProgressThrownValue = null;
                    replaySuspendedUnitOfWork(lanes);
                    break;
                  }
                  lanes = function() {
                    2 !== workInProgressSuspendedReason && 9 !== workInProgressSuspendedReason || workInProgressRoot !== root2 || (workInProgressSuspendedReason = 7);
                    ensureRootIsScheduled(root2);
                  };
                  thrownValue.then(lanes, lanes);
                  break a;
                case 3:
                  workInProgressSuspendedReason = 7;
                  break a;
                case 4:
                  workInProgressSuspendedReason = 5;
                  break a;
                case 7:
                  isThenableResolved(thrownValue) ? (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, replaySuspendedUnitOfWork(lanes)) : (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root2, lanes, thrownValue, 7));
                  break;
                case 5:
                  var resource = null;
                  switch (workInProgress.tag) {
                    case 26:
                      resource = workInProgress.memoizedState;
                    case 5:
                    case 27:
                      var hostFiber = workInProgress;
                      if (resource ? preloadResource(resource) : hostFiber.stateNode.complete) {
                        workInProgressSuspendedReason = 0;
                        workInProgressThrownValue = null;
                        var sibling = hostFiber.sibling;
                        if (null !== sibling) workInProgress = sibling;
                        else {
                          var returnFiber = hostFiber.return;
                          null !== returnFiber ? (workInProgress = returnFiber, completeUnitOfWork(returnFiber)) : workInProgress = null;
                        }
                        break b;
                      }
                  }
                  workInProgressSuspendedReason = 0;
                  workInProgressThrownValue = null;
                  throwAndUnwindWorkLoop(root2, lanes, thrownValue, 5);
                  break;
                case 6:
                  workInProgressSuspendedReason = 0;
                  workInProgressThrownValue = null;
                  throwAndUnwindWorkLoop(root2, lanes, thrownValue, 6);
                  break;
                case 8:
                  resetWorkInProgressStack();
                  workInProgressRootExitStatus = 6;
                  break a;
                default:
                  throw Error(formatProdErrorMessage(462));
              }
            }
            workLoopConcurrentByScheduler();
            break;
          } catch (thrownValue$186) {
            handleThrow(root2, thrownValue$186);
          }
        while (1);
        lastContextDependency = currentlyRenderingFiber$1 = null;
        ReactSharedInternals.H = prevDispatcher;
        ReactSharedInternals.A = prevAsyncDispatcher;
        executionContext = prevExecutionContext;
        if (null !== workInProgress) return 0;
        workInProgressRoot = null;
        workInProgressRootRenderLanes = 0;
        finishQueueingConcurrentUpdates();
        return workInProgressRootExitStatus;
      }
      function workLoopConcurrentByScheduler() {
        for (; null !== workInProgress && !shouldYield(); )
          performUnitOfWork(workInProgress);
      }
      function performUnitOfWork(unitOfWork) {
        var next = beginWork(unitOfWork.alternate, unitOfWork, entangledRenderLanes);
        unitOfWork.memoizedProps = unitOfWork.pendingProps;
        null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
      }
      function replaySuspendedUnitOfWork(unitOfWork) {
        var next = unitOfWork;
        var current = next.alternate;
        switch (next.tag) {
          case 15:
          case 0:
            next = replayFunctionComponent(
              current,
              next,
              next.pendingProps,
              next.type,
              void 0,
              workInProgressRootRenderLanes
            );
            break;
          case 11:
            next = replayFunctionComponent(
              current,
              next,
              next.pendingProps,
              next.type.render,
              next.ref,
              workInProgressRootRenderLanes
            );
            break;
          case 5:
            resetHooksOnUnwind(next);
            var fiber = next;
            fiber === hydrationParentFiber && (isHydrating ? (popToNextHostParent(fiber), 5 === fiber.tag && null != fiber.stateNode && (nextHydratableInstance = fiber.stateNode)) : (popToNextHostParent(fiber), isHydrating = true));
          default:
            unwindInterruptedWork(current, next), next = workInProgress = resetWorkInProgress(next, entangledRenderLanes), next = beginWork(current, next, entangledRenderLanes);
        }
        unitOfWork.memoizedProps = unitOfWork.pendingProps;
        null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
      }
      function throwAndUnwindWorkLoop(root2, unitOfWork, thrownValue, suspendedReason) {
        lastContextDependency = currentlyRenderingFiber$1 = null;
        resetHooksOnUnwind(unitOfWork);
        thenableState$1 = null;
        thenableIndexCounter$1 = 0;
        var returnFiber = unitOfWork.return;
        try {
          if (throwException(
            root2,
            returnFiber,
            unitOfWork,
            thrownValue,
            workInProgressRootRenderLanes
          )) {
            workInProgressRootExitStatus = 1;
            logUncaughtError(
              root2,
              createCapturedValueAtFiber(thrownValue, root2.current)
            );
            workInProgress = null;
            return;
          }
        } catch (error) {
          if (null !== returnFiber) throw workInProgress = returnFiber, error;
          workInProgressRootExitStatus = 1;
          logUncaughtError(
            root2,
            createCapturedValueAtFiber(thrownValue, root2.current)
          );
          workInProgress = null;
          return;
        }
        if (unitOfWork.flags & 32768) {
          if (isHydrating || 1 === suspendedReason) root2 = true;
          else if (workInProgressRootIsPrerendering || 0 !== (workInProgressRootRenderLanes & 536870912))
            root2 = false;
          else if (workInProgressRootDidSkipSuspendedSiblings = root2 = true, 2 === suspendedReason || 9 === suspendedReason || 3 === suspendedReason || 6 === suspendedReason)
            suspendedReason = suspenseHandlerStackCursor.current, null !== suspendedReason && 13 === suspendedReason.tag && (suspendedReason.flags |= 16384);
          unwindUnitOfWork(unitOfWork, root2);
        } else completeUnitOfWork(unitOfWork);
      }
      function completeUnitOfWork(unitOfWork) {
        var completedWork = unitOfWork;
        do {
          if (0 !== (completedWork.flags & 32768)) {
            unwindUnitOfWork(
              completedWork,
              workInProgressRootDidSkipSuspendedSiblings
            );
            return;
          }
          unitOfWork = completedWork.return;
          var next = completeWork(
            completedWork.alternate,
            completedWork,
            entangledRenderLanes
          );
          if (null !== next) {
            workInProgress = next;
            return;
          }
          completedWork = completedWork.sibling;
          if (null !== completedWork) {
            workInProgress = completedWork;
            return;
          }
          workInProgress = completedWork = unitOfWork;
        } while (null !== completedWork);
        0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 5);
      }
      function unwindUnitOfWork(unitOfWork, skipSiblings) {
        do {
          var next = unwindWork(unitOfWork.alternate, unitOfWork);
          if (null !== next) {
            next.flags &= 32767;
            workInProgress = next;
            return;
          }
          next = unitOfWork.return;
          null !== next && (next.flags |= 32768, next.subtreeFlags = 0, next.deletions = null);
          if (!skipSiblings && (unitOfWork = unitOfWork.sibling, null !== unitOfWork)) {
            workInProgress = unitOfWork;
            return;
          }
          workInProgress = unitOfWork = next;
        } while (null !== unitOfWork);
        workInProgressRootExitStatus = 6;
        workInProgress = null;
      }
      function completeRoot(root2, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedState) {
        root2.cancelPendingCommit = null;
        do
          flushPendingEffects();
        while (0 !== pendingEffectsStatus);
        if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
        if (null !== finishedWork) {
          if (finishedWork === root2.current) throw Error(formatProdErrorMessage(177));
          root2 === workInProgressRoot && (workInProgress = workInProgressRoot = null, workInProgressRootRenderLanes = 0);
          pendingFinishedWork = finishedWork;
          pendingEffectsRoot = root2;
          pendingEffectsLanes = lanes;
          pendingPassiveTransitions = transitions;
          pendingRecoverableErrors = recoverableErrors;
          commitRoot(
            root2,
            finishedWork,
            lanes,
            spawnedLane,
            updatedLanes,
            suspendedRetryLanes,
            suspendedState
          );
        }
      }
      function commitRoot(root2, finishedWork, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, suspendedState) {
        var remainingLanes = finishedWork.lanes | finishedWork.childLanes;
        pendingEffectsRemainingLanes = remainingLanes;
        remainingLanes |= concurrentlyUpdatedLanes;
        markRootFinished(
          root2,
          lanes,
          remainingLanes,
          spawnedLane,
          updatedLanes,
          suspendedRetryLanes
        );
        pendingViewTransitionEvents = null;
        (lanes & 335544064) === lanes ? (pendingTransitionTypes = claimQueuedTransitionTypes(root2), spawnedLane = 10262) : (pendingTransitionTypes = null, spawnedLane = 10256);
        0 !== (finishedWork.subtreeFlags & spawnedLane) || 0 !== (finishedWork.flags & spawnedLane) ? (root2.callbackNode = null, root2.callbackPriority = 0, scheduleCallback$1(NormalPriority$1, function() {
          flushPassiveEffects();
          return null;
        })) : (root2.callbackNode = null, root2.callbackPriority = 0);
        shouldStartViewTransition = false;
        spawnedLane = 0 !== (finishedWork.flags & 13878);
        if (0 !== (finishedWork.subtreeFlags & 13878) || spawnedLane) {
          spawnedLane = ReactSharedInternals.T;
          ReactSharedInternals.T = null;
          updatedLanes = ReactDOMSharedInternals.p;
          ReactDOMSharedInternals.p = 2;
          suspendedRetryLanes = executionContext;
          executionContext |= 4;
          try {
            commitBeforeMutationEffects(root2, finishedWork, lanes);
          } finally {
            executionContext = suspendedRetryLanes, ReactDOMSharedInternals.p = updatedLanes, ReactSharedInternals.T = spawnedLane;
          }
        }
        pendingEffectsStatus = 1;
        shouldStartViewTransition ? pendingViewTransition = startViewTransition(
          suspendedState,
          root2.containerInfo,
          pendingTransitionTypes,
          flushMutationEffects,
          flushLayoutEffects,
          flushAfterMutationEffects,
          flushSpawnedWork,
          flushPassiveEffects,
          reportViewTransitionError,
          null,
          null
        ) : (flushMutationEffects(), flushLayoutEffects(), flushSpawnedWork());
      }
      function reportViewTransitionError(error) {
        if (0 !== pendingEffectsStatus) {
          var onRecoverableError = pendingEffectsRoot.onRecoverableError;
          onRecoverableError(error, { componentStack: null });
        }
      }
      function flushAfterMutationEffects() {
        3 === pendingEffectsStatus && (pendingEffectsStatus = 0, commitAfterMutationEffectsOnFiber(pendingFinishedWork, pendingEffectsRoot), pendingEffectsStatus = 4);
      }
      function flushMutationEffects() {
        if (1 === pendingEffectsStatus) {
          pendingEffectsStatus = 0;
          var root2 = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, rootMutationHasEffect = 0 !== (finishedWork.flags & 13878);
          if (0 !== (finishedWork.subtreeFlags & 13878) || rootMutationHasEffect) {
            rootMutationHasEffect = ReactSharedInternals.T;
            ReactSharedInternals.T = null;
            var previousPriority = ReactDOMSharedInternals.p;
            ReactDOMSharedInternals.p = 2;
            var prevExecutionContext = executionContext;
            executionContext |= 4;
            try {
              inUpdateViewTransition = rootViewTransitionAffected = false;
              commitMutationEffectsOnFiber(finishedWork, root2, lanes);
              lanes = selectionInformation;
              var curFocusedElem = getActiveElementDeep(root2.containerInfo), priorFocusedElem = lanes.focusedElem, priorSelectionRange = lanes.selectionRange;
              if (curFocusedElem !== priorFocusedElem && priorFocusedElem && priorFocusedElem.ownerDocument && containsNode(
                priorFocusedElem.ownerDocument.documentElement,
                priorFocusedElem
              )) {
                if (null !== priorSelectionRange && hasSelectionCapabilities(priorFocusedElem)) {
                  var start = priorSelectionRange.start, end = priorSelectionRange.end;
                  void 0 === end && (end = start);
                  if ("selectionStart" in priorFocusedElem)
                    priorFocusedElem.selectionStart = start, priorFocusedElem.selectionEnd = Math.min(
                      end,
                      priorFocusedElem.value.length
                    );
                  else {
                    var doc = priorFocusedElem.ownerDocument || document, win = doc && doc.defaultView || window;
                    if (win.getSelection) {
                      var selection = win.getSelection(), length = priorFocusedElem.textContent.length, start$jscomp$0 = Math.min(priorSelectionRange.start, length), end$jscomp$0 = void 0 === priorSelectionRange.end ? start$jscomp$0 : Math.min(priorSelectionRange.end, length);
                      !selection.extend && start$jscomp$0 > end$jscomp$0 && (curFocusedElem = end$jscomp$0, end$jscomp$0 = start$jscomp$0, start$jscomp$0 = curFocusedElem);
                      var startMarker = getNodeForCharacterOffset(
                        priorFocusedElem,
                        start$jscomp$0
                      ), endMarker = getNodeForCharacterOffset(
                        priorFocusedElem,
                        end$jscomp$0
                      );
                      if (startMarker && endMarker && (1 !== selection.rangeCount || selection.anchorNode !== startMarker.node || selection.anchorOffset !== startMarker.offset || selection.focusNode !== endMarker.node || selection.focusOffset !== endMarker.offset)) {
                        var range = doc.createRange();
                        range.setStart(startMarker.node, startMarker.offset);
                        selection.removeAllRanges();
                        start$jscomp$0 > end$jscomp$0 ? (selection.addRange(range), selection.extend(endMarker.node, endMarker.offset)) : (range.setEnd(endMarker.node, endMarker.offset), selection.addRange(range));
                      }
                    }
                  }
                }
                doc = [];
                for (selection = priorFocusedElem; selection = selection.parentNode; )
                  1 === selection.nodeType && doc.push({
                    element: selection,
                    left: selection.scrollLeft,
                    top: selection.scrollTop
                  });
                "function" === typeof priorFocusedElem.focus && priorFocusedElem.focus();
                for (priorFocusedElem = 0; priorFocusedElem < doc.length; priorFocusedElem++) {
                  var info = doc[priorFocusedElem];
                  info.element.scrollLeft = info.left;
                  info.element.scrollTop = info.top;
                }
              }
              _enabled = !!eventsEnabled;
              selectionInformation = eventsEnabled = null;
            } finally {
              executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootMutationHasEffect;
            }
          }
          root2.current = finishedWork;
          pendingEffectsStatus = 2;
        }
      }
      function flushLayoutEffects() {
        if (2 === pendingEffectsStatus) {
          pendingEffectsStatus = 0;
          var root2 = pendingEffectsRoot, finishedWork = pendingFinishedWork, rootHasLayoutEffect = 0 !== (finishedWork.flags & 8772);
          if (0 !== (finishedWork.subtreeFlags & 8772) || rootHasLayoutEffect) {
            rootHasLayoutEffect = ReactSharedInternals.T;
            ReactSharedInternals.T = null;
            var previousPriority = ReactDOMSharedInternals.p;
            ReactDOMSharedInternals.p = 2;
            var prevExecutionContext = executionContext;
            executionContext |= 4;
            try {
              commitLayoutEffectOnFiber(root2, finishedWork.alternate, finishedWork);
            } finally {
              executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootHasLayoutEffect;
            }
          }
          pendingEffectsStatus = 3;
        }
      }
      function flushSpawnedWork() {
        if (4 === pendingEffectsStatus || 3 === pendingEffectsStatus) {
          pendingEffectsStatus = 0;
          var committedViewTransition = pendingViewTransition;
          pendingViewTransition = null;
          requestPaint();
          var root2 = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, recoverableErrors = pendingRecoverableErrors, passiveSubtreeMask = (lanes & 335544064) === lanes ? 10262 : 10256;
          0 !== (finishedWork.subtreeFlags & passiveSubtreeMask) || 0 !== (finishedWork.flags & passiveSubtreeMask) ? pendingEffectsStatus = 5 : (pendingEffectsStatus = 0, pendingFinishedWork = pendingEffectsRoot = null, releaseRootPooledCache(root2, root2.pendingLanes));
          passiveSubtreeMask = root2.pendingLanes;
          0 === passiveSubtreeMask && (legacyErrorBoundariesThatAlreadyFailed = null);
          lanesToEventPriority(lanes);
          finishedWork = finishedWork.stateNode;
          if (injectedHook && "function" === typeof injectedHook.onCommitFiberRoot)
            try {
              injectedHook.onCommitFiberRoot(
                rendererID,
                finishedWork,
                void 0,
                128 === (finishedWork.current.flags & 128)
              );
            } catch (err) {
            }
          if (null !== recoverableErrors) {
            finishedWork = ReactSharedInternals.T;
            passiveSubtreeMask = ReactDOMSharedInternals.p;
            ReactDOMSharedInternals.p = 2;
            ReactSharedInternals.T = null;
            try {
              for (var onRecoverableError = root2.onRecoverableError, i = 0; i < recoverableErrors.length; i++) {
                var recoverableError = recoverableErrors[i];
                onRecoverableError(recoverableError.value, {
                  componentStack: recoverableError.stack
                });
              }
            } finally {
              ReactSharedInternals.T = finishedWork, ReactDOMSharedInternals.p = passiveSubtreeMask;
            }
          }
          recoverableErrors = pendingViewTransitionEvents;
          onRecoverableError = pendingTransitionTypes;
          pendingTransitionTypes = null;
          if (null !== recoverableErrors && (pendingViewTransitionEvents = null, null === onRecoverableError && (onRecoverableError = []), null !== committedViewTransition))
            for (recoverableError = 0; recoverableError < recoverableErrors.length; recoverableError++)
              finishedWork = (0, recoverableErrors[recoverableError])(
                onRecoverableError
              ), void 0 !== finishedWork && committedViewTransition.finished.finally(finishedWork);
          0 !== (pendingEffectsLanes & 3) && flushPendingEffects();
          ensureRootIsScheduled(root2);
          passiveSubtreeMask = root2.pendingLanes;
          0 !== (lanes & 261930) && 0 !== (passiveSubtreeMask & 42) ? root2 === rootWithNestedUpdates ? nestedUpdateCount++ : (nestedUpdateCount = 0, rootWithNestedUpdates = root2) : (nestedUpdateCount = 0, rootWithNestedUpdates = null);
          flushSyncWorkAcrossRoots_impl(0, false);
        }
      }
      function releaseRootPooledCache(root2, remainingLanes) {
        0 === (root2.pooledCacheLanes &= remainingLanes) && (remainingLanes = root2.pooledCache, null != remainingLanes && (root2.pooledCache = null, releaseCache(remainingLanes)));
      }
      function flushPendingEffects() {
        null !== pendingViewTransition && (pendingViewTransition.skipTransition(), pendingViewTransition = null);
        flushMutationEffects();
        flushLayoutEffects();
        flushSpawnedWork();
        return flushPassiveEffects();
      }
      function flushPassiveEffects() {
        if (5 !== pendingEffectsStatus) return false;
        var root2 = pendingEffectsRoot, remainingLanes = pendingEffectsRemainingLanes;
        pendingEffectsRemainingLanes = 0;
        var renderPriority = lanesToEventPriority(pendingEffectsLanes), prevTransition = ReactSharedInternals.T, previousPriority = ReactDOMSharedInternals.p;
        try {
          ReactDOMSharedInternals.p = 32 > renderPriority ? 32 : renderPriority;
          ReactSharedInternals.T = null;
          renderPriority = pendingPassiveTransitions;
          pendingPassiveTransitions = null;
          var root$jscomp$0 = pendingEffectsRoot, lanes = pendingEffectsLanes;
          pendingEffectsStatus = 0;
          pendingFinishedWork = pendingEffectsRoot = null;
          pendingEffectsLanes = 0;
          if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(331));
          var prevExecutionContext = executionContext;
          executionContext |= 4;
          commitPassiveUnmountOnFiber(root$jscomp$0.current);
          commitPassiveMountOnFiber(
            root$jscomp$0,
            root$jscomp$0.current,
            lanes,
            renderPriority
          );
          executionContext = prevExecutionContext;
          flushSyncWorkAcrossRoots_impl(0, false);
          if (injectedHook && "function" === typeof injectedHook.onPostCommitFiberRoot)
            try {
              injectedHook.onPostCommitFiberRoot(rendererID, root$jscomp$0);
            } catch (err) {
            }
          return true;
        } finally {
          ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition, releaseRootPooledCache(root2, remainingLanes);
        }
      }
      function captureCommitPhaseErrorOnRoot(rootFiber, sourceFiber, error) {
        sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
        sourceFiber = createRootErrorUpdate(rootFiber.stateNode, sourceFiber, 2);
        rootFiber = enqueueUpdate(rootFiber, sourceFiber, 2);
        null !== rootFiber && (markRootUpdated$1(rootFiber, 2), ensureRootIsScheduled(rootFiber));
      }
      function captureCommitPhaseError(sourceFiber, nearestMountedAncestor, error) {
        if (3 === sourceFiber.tag)
          captureCommitPhaseErrorOnRoot(sourceFiber, sourceFiber, error);
        else
          for (; null !== nearestMountedAncestor; ) {
            if (3 === nearestMountedAncestor.tag) {
              captureCommitPhaseErrorOnRoot(
                nearestMountedAncestor,
                sourceFiber,
                error
              );
              break;
            } else if (1 === nearestMountedAncestor.tag) {
              var instance = nearestMountedAncestor.stateNode;
              if ("function" === typeof nearestMountedAncestor.type.getDerivedStateFromError || "function" === typeof instance.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(instance))) {
                sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
                error = createClassErrorUpdate(2);
                instance = enqueueUpdate(nearestMountedAncestor, error, 2);
                null !== instance && (initializeClassErrorUpdate(
                  error,
                  instance,
                  nearestMountedAncestor,
                  sourceFiber
                ), markRootUpdated$1(instance, 2), ensureRootIsScheduled(instance));
                break;
              }
            }
            nearestMountedAncestor = nearestMountedAncestor.return;
          }
      }
      function attachPingListener(root2, wakeable, lanes) {
        var pingCache = root2.pingCache;
        if (null === pingCache) {
          pingCache = root2.pingCache = new PossiblyWeakMap();
          var threadIDs = /* @__PURE__ */ new Set();
          pingCache.set(wakeable, threadIDs);
        } else
          threadIDs = pingCache.get(wakeable), void 0 === threadIDs && (threadIDs = /* @__PURE__ */ new Set(), pingCache.set(wakeable, threadIDs));
        threadIDs.has(lanes) || (workInProgressRootDidAttachPingListener = true, threadIDs.add(lanes), root2 = pingSuspendedRoot.bind(null, root2, wakeable, lanes), wakeable.then(root2, root2));
      }
      function pingSuspendedRoot(root2, wakeable, pingedLanes) {
        var pingCache = root2.pingCache;
        null !== pingCache && pingCache.delete(wakeable);
        root2.pingedLanes |= root2.suspendedLanes & pingedLanes;
        root2.warmLanes &= ~pingedLanes;
        workInProgressRoot === root2 && (workInProgressRootRenderLanes & pingedLanes) === pingedLanes && (4 === workInProgressRootExitStatus || 3 === workInProgressRootExitStatus && (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes && 300 > now() - globalMostRecentFallbackTime ? 0 === (executionContext & 2) ? prepareFreshStack(root2, 0) : workInProgressRootPingedLanes |= pingedLanes : workInProgressRootPingedLanes |= pingedLanes, workInProgressSuspendedRetryLanes === workInProgressRootRenderLanes && (workInProgressSuspendedRetryLanes = 0));
        ensureRootIsScheduled(root2);
      }
      function retryTimedOutBoundary(boundaryFiber, retryLane) {
        0 === retryLane && (retryLane = claimNextRetryLane());
        boundaryFiber = enqueueConcurrentRenderForLane(boundaryFiber, retryLane);
        null !== boundaryFiber && (markRootUpdated$1(boundaryFiber, retryLane), ensureRootIsScheduled(boundaryFiber));
      }
      function retryDehydratedSuspenseBoundary(boundaryFiber) {
        var suspenseState = boundaryFiber.memoizedState, retryLane = 0;
        null !== suspenseState && (retryLane = suspenseState.retryLane);
        retryTimedOutBoundary(boundaryFiber, retryLane);
      }
      function resolveRetryWakeable(boundaryFiber, wakeable) {
        var retryLane = 0;
        switch (boundaryFiber.tag) {
          case 31:
          case 13:
            var retryCache = boundaryFiber.stateNode;
            var suspenseState = boundaryFiber.memoizedState;
            null !== suspenseState && (retryLane = suspenseState.retryLane);
            break;
          case 19:
            retryCache = boundaryFiber.stateNode;
            break;
          case 22:
            retryCache = boundaryFiber.stateNode._retryCache;
            break;
          default:
            throw Error(formatProdErrorMessage(314));
        }
        null !== retryCache && retryCache.delete(wakeable);
        retryTimedOutBoundary(boundaryFiber, retryLane);
      }
      function scheduleCallback$1(priorityLevel, callback) {
        return scheduleCallback$3(priorityLevel, callback);
      }
      var firstScheduledRoot = null;
      var lastScheduledRoot = null;
      var didScheduleMicrotask = false;
      var mightHavePendingSyncWork = false;
      var isFlushingWork = false;
      var currentEventTransitionLane = 0;
      function ensureRootIsScheduled(root2) {
        root2 !== lastScheduledRoot && null === root2.next && (null === lastScheduledRoot ? firstScheduledRoot = lastScheduledRoot = root2 : lastScheduledRoot = lastScheduledRoot.next = root2);
        mightHavePendingSyncWork = true;
        didScheduleMicrotask || (didScheduleMicrotask = true, scheduleImmediateRootScheduleTask());
      }
      function flushSyncWorkAcrossRoots_impl(syncTransitionLanes, onlyLegacy) {
        if (!isFlushingWork && mightHavePendingSyncWork) {
          isFlushingWork = true;
          do {
            var didPerformSomeWork = false;
            for (var root$190 = firstScheduledRoot; null !== root$190; ) {
              if (!onlyLegacy)
                if (0 !== syncTransitionLanes) {
                  var pendingLanes = root$190.pendingLanes;
                  if (0 === pendingLanes) var JSCompiler_inline_result = 0;
                  else {
                    var suspendedLanes = root$190.suspendedLanes, pingedLanes = root$190.pingedLanes;
                    JSCompiler_inline_result = (1 << 31 - clz32(42 | syncTransitionLanes) + 1) - 1;
                    JSCompiler_inline_result &= pendingLanes & ~(suspendedLanes & ~pingedLanes);
                    JSCompiler_inline_result = JSCompiler_inline_result & 201326741 ? JSCompiler_inline_result & 201326741 | 1 : JSCompiler_inline_result ? JSCompiler_inline_result | 2 : 0;
                  }
                  0 !== JSCompiler_inline_result && (didPerformSomeWork = true, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
                } else
                  JSCompiler_inline_result = workInProgressRootRenderLanes, JSCompiler_inline_result = getNextLanes(
                    root$190,
                    root$190 === workInProgressRoot ? JSCompiler_inline_result : 0,
                    null !== root$190.cancelPendingCommit || -1 !== root$190.timeoutHandle
                  ), 0 === (JSCompiler_inline_result & 3) || checkIfRootIsPrerendering(root$190, JSCompiler_inline_result) || (didPerformSomeWork = true, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
              root$190 = root$190.next;
            }
          } while (didPerformSomeWork);
          isFlushingWork = false;
        }
      }
      function processRootScheduleInImmediateTask() {
        processRootScheduleInMicrotask();
      }
      function processRootScheduleInMicrotask() {
        mightHavePendingSyncWork = didScheduleMicrotask = false;
        var syncTransitionLanes = 0;
        0 !== currentEventTransitionLane && shouldAttemptEagerTransition() && (syncTransitionLanes = currentEventTransitionLane);
        for (var currentTime = now(), prev = null, root2 = firstScheduledRoot; null !== root2; ) {
          var next = root2.next, nextLanes = scheduleTaskForRootDuringMicrotask(root2, currentTime);
          if (0 === nextLanes)
            root2.next = null, null === prev ? firstScheduledRoot = next : prev.next = next, null === next && (lastScheduledRoot = prev);
          else if (prev = root2, 0 !== syncTransitionLanes || 0 !== (nextLanes & 3))
            mightHavePendingSyncWork = true;
          root2 = next;
        }
        0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus || flushSyncWorkAcrossRoots_impl(syncTransitionLanes, false);
        0 !== currentEventTransitionLane && (currentEventTransitionLane = 0);
      }
      function scheduleTaskForRootDuringMicrotask(root2, currentTime) {
        for (var suspendedLanes = root2.suspendedLanes, pingedLanes = root2.pingedLanes, expirationTimes = root2.expirationTimes, lanes = root2.pendingLanes & -62914561; 0 < lanes; ) {
          var index$5 = 31 - clz32(lanes), lane = 1 << index$5, expirationTime = expirationTimes[index$5];
          if (-1 === expirationTime) {
            if (0 === (lane & suspendedLanes) || 0 !== (lane & pingedLanes))
              expirationTimes[index$5] = computeExpirationTime(lane, currentTime);
          } else expirationTime <= currentTime && (root2.expiredLanes |= lane);
          lanes &= ~lane;
        }
        currentTime = workInProgressRoot;
        suspendedLanes = workInProgressRootRenderLanes;
        suspendedLanes = getNextLanes(
          root2,
          root2 === currentTime ? suspendedLanes : 0,
          null !== root2.cancelPendingCommit || -1 !== root2.timeoutHandle
        );
        pingedLanes = root2.callbackNode;
        if (0 === suspendedLanes || root2 === currentTime && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root2.cancelPendingCommit)
          return null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes), root2.callbackNode = null, root2.callbackPriority = 0;
        if (0 === (suspendedLanes & 3) || checkIfRootIsPrerendering(root2, suspendedLanes)) {
          currentTime = suspendedLanes & -suspendedLanes;
          if (currentTime === root2.callbackPriority) return currentTime;
          null !== pingedLanes && cancelCallback$1(pingedLanes);
          switch (lanesToEventPriority(suspendedLanes)) {
            case 2:
            case 8:
              suspendedLanes = UserBlockingPriority;
              break;
            case 32:
              suspendedLanes = NormalPriority$1;
              break;
            case 268435456:
              suspendedLanes = IdlePriority;
              break;
            default:
              suspendedLanes = NormalPriority$1;
          }
          pingedLanes = performWorkOnRootViaSchedulerTask.bind(null, root2);
          suspendedLanes = scheduleCallback$3(suspendedLanes, pingedLanes);
          root2.callbackPriority = currentTime;
          root2.callbackNode = suspendedLanes;
          return currentTime;
        }
        null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes);
        root2.callbackPriority = 2;
        root2.callbackNode = null;
        return 2;
      }
      function performWorkOnRootViaSchedulerTask(root2, didTimeout) {
        if (0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus)
          return root2.callbackNode = null, root2.callbackPriority = 0, null;
        var originalCallbackNode = root2.callbackNode;
        if (flushPendingEffects() && root2.callbackNode !== originalCallbackNode)
          return null;
        var workInProgressRootRenderLanes$jscomp$0 = workInProgressRootRenderLanes;
        workInProgressRootRenderLanes$jscomp$0 = getNextLanes(
          root2,
          root2 === workInProgressRoot ? workInProgressRootRenderLanes$jscomp$0 : 0,
          null !== root2.cancelPendingCommit || -1 !== root2.timeoutHandle
        );
        if (0 === workInProgressRootRenderLanes$jscomp$0) return null;
        performWorkOnRoot(root2, workInProgressRootRenderLanes$jscomp$0, didTimeout);
        scheduleTaskForRootDuringMicrotask(root2, now());
        return null != root2.callbackNode && root2.callbackNode === originalCallbackNode ? performWorkOnRootViaSchedulerTask.bind(null, root2) : null;
      }
      function performSyncWorkOnRoot(root2, lanes) {
        if (flushPendingEffects()) return null;
        performWorkOnRoot(root2, lanes, true);
      }
      function scheduleImmediateRootScheduleTask() {
        scheduleMicrotask(function() {
          0 !== (executionContext & 6) ? scheduleCallback$3(
            ImmediatePriority,
            processRootScheduleInImmediateTask
          ) : processRootScheduleInMicrotask();
        });
      }
      function requestTransitionLane() {
        if (0 === currentEventTransitionLane) {
          var actionScopeLane = currentEntangledLane;
          0 === actionScopeLane && (actionScopeLane = nextTransitionUpdateLane, nextTransitionUpdateLane <<= 1, 0 === (nextTransitionUpdateLane & 261888) && (nextTransitionUpdateLane = 256));
          currentEventTransitionLane = actionScopeLane;
        }
        return currentEventTransitionLane;
      }
      function coerceFormActionProp(actionProp) {
        return null == actionProp || "symbol" === typeof actionProp || "boolean" === typeof actionProp ? null : "function" === typeof actionProp ? actionProp : sanitizeURL(actionProp);
      }
      function extractEvents$1(dispatchQueue, domEventName, maybeTargetInst, nativeEvent, nativeEventTarget) {
        if ("submit" === domEventName && maybeTargetInst && maybeTargetInst.stateNode === nativeEventTarget) {
          var action = coerceFormActionProp(
            (nativeEventTarget[internalPropsKey] || null).action
          ), submitter = nativeEvent.submitter;
          submitter && (domEventName = (domEventName = submitter[internalPropsKey] || null) ? coerceFormActionProp(domEventName.formAction) : submitter.getAttribute("formAction"), null !== domEventName && (action = domEventName, submitter = null));
          var event = new SyntheticEvent(
            "action",
            "action",
            null,
            nativeEvent,
            nativeEventTarget
          );
          dispatchQueue.push({
            event,
            listeners: [
              {
                instance: null,
                listener: function() {
                  if (nativeEvent.defaultPrevented) {
                    if (0 !== currentEventTransitionLane) {
                      var formData = new FormData(nativeEventTarget, submitter);
                      startHostTransition(
                        maybeTargetInst,
                        {
                          pending: true,
                          data: formData,
                          method: nativeEventTarget.method,
                          action
                        },
                        null,
                        formData
                      );
                    }
                  } else
                    "function" === typeof action && (event.preventDefault(), formData = new FormData(nativeEventTarget, submitter), startHostTransition(
                      maybeTargetInst,
                      {
                        pending: true,
                        data: formData,
                        method: nativeEventTarget.method,
                        action
                      },
                      action,
                      formData
                    ));
                },
                currentTarget: nativeEventTarget
              }
            ]
          });
        }
      }
      for (i$jscomp$inline_1667 = 0; i$jscomp$inline_1667 < simpleEventPluginEvents.length; i$jscomp$inline_1667++) {
        eventName$jscomp$inline_1668 = simpleEventPluginEvents[i$jscomp$inline_1667], domEventName$jscomp$inline_1669 = eventName$jscomp$inline_1668.toLowerCase(), capitalizedEvent$jscomp$inline_1670 = eventName$jscomp$inline_1668[0].toUpperCase() + eventName$jscomp$inline_1668.slice(1);
        registerSimpleEvent(
          domEventName$jscomp$inline_1669,
          "on" + capitalizedEvent$jscomp$inline_1670
        );
      }
      var eventName$jscomp$inline_1668;
      var domEventName$jscomp$inline_1669;
      var capitalizedEvent$jscomp$inline_1670;
      var i$jscomp$inline_1667;
      registerSimpleEvent(ANIMATION_END, "onAnimationEnd");
      registerSimpleEvent(ANIMATION_ITERATION, "onAnimationIteration");
      registerSimpleEvent(ANIMATION_START, "onAnimationStart");
      registerSimpleEvent("dblclick", "onDoubleClick");
      registerSimpleEvent("focusin", "onFocus");
      registerSimpleEvent("focusout", "onBlur");
      registerSimpleEvent(TRANSITION_RUN, "onTransitionRun");
      registerSimpleEvent(TRANSITION_START, "onTransitionStart");
      registerSimpleEvent(TRANSITION_CANCEL, "onTransitionCancel");
      registerSimpleEvent(TRANSITION_END, "onTransitionEnd");
      registerDirectEvent("onMouseEnter", ["mouseout", "mouseover"]);
      registerDirectEvent("onMouseLeave", ["mouseout", "mouseover"]);
      registerDirectEvent("onPointerEnter", ["pointerout", "pointerover"]);
      registerDirectEvent("onPointerLeave", ["pointerout", "pointerover"]);
      registerTwoPhaseEvent(
        "onChange",
        "change click focusin focusout input keydown keyup selectionchange".split(" ")
      );
      registerTwoPhaseEvent(
        "onSelect",
        "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
          " "
        )
      );
      registerTwoPhaseEvent("onBeforeInput", [
        "compositionend",
        "keypress",
        "textInput",
        "paste"
      ]);
      registerTwoPhaseEvent(
        "onCompositionEnd",
        "compositionend focusout keydown keypress keyup mousedown".split(" ")
      );
      registerTwoPhaseEvent(
        "onCompositionStart",
        "compositionstart focusout keydown keypress keyup mousedown".split(" ")
      );
      registerTwoPhaseEvent(
        "onCompositionUpdate",
        "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
      );
      var mediaEventTypes = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
        " "
      );
      var nonDelegatedEvents = new Set(
        "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(mediaEventTypes)
      );
      function processDispatchQueue(dispatchQueue, eventSystemFlags) {
        eventSystemFlags = 0 !== (eventSystemFlags & 4);
        for (var i = 0; i < dispatchQueue.length; i++) {
          var _dispatchQueue$i = dispatchQueue[i], event = _dispatchQueue$i.event;
          _dispatchQueue$i = _dispatchQueue$i.listeners;
          a: {
            var previousInstance = void 0;
            if (eventSystemFlags)
              for (var i$jscomp$0 = _dispatchQueue$i.length - 1; 0 <= i$jscomp$0; i$jscomp$0--) {
                var _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0], instance = _dispatchListeners$i.instance, currentTarget = _dispatchListeners$i.currentTarget;
                _dispatchListeners$i = _dispatchListeners$i.listener;
                if (instance !== previousInstance && event.isPropagationStopped())
                  break a;
                previousInstance = _dispatchListeners$i;
                event.currentTarget = currentTarget;
                try {
                  previousInstance(event);
                } catch (error) {
                  reportGlobalError(error);
                }
                event.currentTarget = null;
                previousInstance = instance;
              }
            else
              for (i$jscomp$0 = 0; i$jscomp$0 < _dispatchQueue$i.length; i$jscomp$0++) {
                _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0];
                instance = _dispatchListeners$i.instance;
                currentTarget = _dispatchListeners$i.currentTarget;
                _dispatchListeners$i = _dispatchListeners$i.listener;
                if (instance !== previousInstance && event.isPropagationStopped())
                  break a;
                previousInstance = _dispatchListeners$i;
                event.currentTarget = currentTarget;
                try {
                  previousInstance(event);
                } catch (error) {
                  reportGlobalError(error);
                }
                event.currentTarget = null;
                previousInstance = instance;
              }
          }
        }
      }
      function listenToNonDelegatedEvent(domEventName, targetElement) {
        var JSCompiler_inline_result = targetElement[internalEventHandlersKey];
        void 0 === JSCompiler_inline_result && (JSCompiler_inline_result = targetElement[internalEventHandlersKey] = /* @__PURE__ */ new Set());
        var listenerSetKey = domEventName + "__bubble";
        JSCompiler_inline_result.has(listenerSetKey) || (addTrappedEventListener(targetElement, domEventName, 2, false), JSCompiler_inline_result.add(listenerSetKey));
      }
      function listenToNativeEvent(domEventName, isCapturePhaseListener, target) {
        var eventSystemFlags = 0;
        isCapturePhaseListener && (eventSystemFlags |= 4);
        addTrappedEventListener(
          target,
          domEventName,
          eventSystemFlags,
          isCapturePhaseListener
        );
      }
      var listeningMarker = "_reactListening" + Math.random().toString(36).slice(2);
      function listenToAllSupportedEvents(rootContainerElement) {
        if (!rootContainerElement[listeningMarker]) {
          rootContainerElement[listeningMarker] = true;
          allNativeEvents.forEach(function(domEventName) {
            "selectionchange" !== domEventName && (nonDelegatedEvents.has(domEventName) || listenToNativeEvent(domEventName, false, rootContainerElement), listenToNativeEvent(domEventName, true, rootContainerElement));
          });
          var ownerDocument = 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
          null === ownerDocument || ownerDocument[listeningMarker] || (ownerDocument[listeningMarker] = true, listenToNativeEvent("selectionchange", false, ownerDocument));
        }
      }
      function addTrappedEventListener(targetContainer, domEventName, eventSystemFlags, isCapturePhaseListener) {
        switch (getEventPriority(domEventName)) {
          case 2:
            var listenerWrapper = dispatchDiscreteEvent;
            break;
          case 8:
            listenerWrapper = dispatchContinuousEvent;
            break;
          default:
            listenerWrapper = dispatchEvent;
        }
        eventSystemFlags = listenerWrapper.bind(
          null,
          domEventName,
          eventSystemFlags,
          targetContainer
        );
        listenerWrapper = void 0;
        !passiveBrowserEventsSupported || "touchstart" !== domEventName && "touchmove" !== domEventName && "wheel" !== domEventName || (listenerWrapper = true);
        isCapturePhaseListener ? void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
          capture: true,
          passive: listenerWrapper
        }) : targetContainer.addEventListener(domEventName, eventSystemFlags, true) : void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
          passive: listenerWrapper
        }) : targetContainer.addEventListener(domEventName, eventSystemFlags, false);
      }
      function dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, targetInst$jscomp$0, targetContainer) {
        var ancestorInst = targetInst$jscomp$0;
        if (0 === (eventSystemFlags & 1) && 0 === (eventSystemFlags & 2) && null !== targetInst$jscomp$0)
          a: for (; ; ) {
            if (null === targetInst$jscomp$0) return;
            var nodeTag = targetInst$jscomp$0.tag;
            if (3 === nodeTag || 4 === nodeTag) {
              var container = targetInst$jscomp$0.stateNode.containerInfo;
              if (container === targetContainer) break;
              if (4 === nodeTag)
                for (nodeTag = targetInst$jscomp$0.return; null !== nodeTag; ) {
                  var grandTag = nodeTag.tag;
                  if ((3 === grandTag || 4 === grandTag) && nodeTag.stateNode.containerInfo === targetContainer)
                    return;
                  nodeTag = nodeTag.return;
                }
              for (; null !== container; ) {
                nodeTag = getClosestInstanceFromNode(container);
                if (null === nodeTag) return;
                grandTag = nodeTag.tag;
                if (5 === grandTag || 6 === grandTag || 26 === grandTag || 27 === grandTag) {
                  targetInst$jscomp$0 = ancestorInst = nodeTag;
                  continue a;
                }
                container = container.parentNode;
              }
            }
            targetInst$jscomp$0 = targetInst$jscomp$0.return;
          }
        batchedUpdates$1(function() {
          var targetInst = ancestorInst, nativeEventTarget = getEventTarget(nativeEvent), dispatchQueue = [];
          a: {
            var reactName = topLevelEventsToReactNames.get(domEventName);
            if (void 0 !== reactName) {
              var SyntheticEventCtor = SyntheticEvent, reactEventType = domEventName;
              switch (domEventName) {
                case "keypress":
                  if (0 === getEventCharCode(nativeEvent)) break a;
                case "keydown":
                case "keyup":
                  SyntheticEventCtor = SyntheticKeyboardEvent;
                  break;
                case "focusin":
                  reactEventType = "focus";
                  SyntheticEventCtor = SyntheticFocusEvent;
                  break;
                case "focusout":
                  reactEventType = "blur";
                  SyntheticEventCtor = SyntheticFocusEvent;
                  break;
                case "beforeblur":
                case "afterblur":
                  SyntheticEventCtor = SyntheticFocusEvent;
                  break;
                case "click":
                  if (2 === nativeEvent.button) break a;
                case "auxclick":
                case "dblclick":
                case "mousedown":
                case "mousemove":
                case "mouseup":
                case "mouseout":
                case "mouseover":
                case "contextmenu":
                  SyntheticEventCtor = SyntheticMouseEvent;
                  break;
                case "drag":
                case "dragend":
                case "dragenter":
                case "dragexit":
                case "dragleave":
                case "dragover":
                case "dragstart":
                case "drop":
                  SyntheticEventCtor = SyntheticDragEvent;
                  break;
                case "touchcancel":
                case "touchend":
                case "touchmove":
                case "touchstart":
                  SyntheticEventCtor = SyntheticTouchEvent;
                  break;
                case ANIMATION_END:
                case ANIMATION_ITERATION:
                case ANIMATION_START:
                  SyntheticEventCtor = SyntheticAnimationEvent;
                  break;
                case TRANSITION_END:
                  SyntheticEventCtor = SyntheticTransitionEvent;
                  break;
                case "scroll":
                case "scrollend":
                  SyntheticEventCtor = SyntheticUIEvent;
                  break;
                case "wheel":
                  SyntheticEventCtor = SyntheticWheelEvent;
                  break;
                case "copy":
                case "cut":
                case "paste":
                  SyntheticEventCtor = SyntheticClipboardEvent;
                  break;
                case "gotpointercapture":
                case "lostpointercapture":
                case "pointercancel":
                case "pointerdown":
                case "pointermove":
                case "pointerout":
                case "pointerover":
                case "pointerup":
                  SyntheticEventCtor = SyntheticPointerEvent;
                  break;
                case "submit":
                  SyntheticEventCtor = SyntheticSubmitEvent;
                  break;
                case "toggle":
                case "beforetoggle":
                  SyntheticEventCtor = SyntheticToggleEvent;
              }
              var inCapturePhase = 0 !== (eventSystemFlags & 4), accumulateTargetOnly = !inCapturePhase && ("scroll" === domEventName || "scrollend" === domEventName), reactEventName = inCapturePhase ? null !== reactName ? reactName + "Capture" : null : reactName;
              inCapturePhase = [];
              for (var instance = targetInst, lastHostComponent; null !== instance; ) {
                var _instance = instance;
                lastHostComponent = _instance.stateNode;
                _instance = _instance.tag;
                5 !== _instance && 26 !== _instance && 27 !== _instance || null === lastHostComponent || null === reactEventName || (_instance = getListener(instance, reactEventName), null != _instance && inCapturePhase.push(
                  createDispatchListener(instance, _instance, lastHostComponent)
                ));
                if (accumulateTargetOnly) break;
                instance = instance.return;
              }
              0 < inCapturePhase.length && (reactName = new SyntheticEventCtor(
                reactName,
                reactEventType,
                null,
                nativeEvent,
                nativeEventTarget
              ), dispatchQueue.push({ event: reactName, listeners: inCapturePhase }));
            }
          }
          if (0 === (eventSystemFlags & 7)) {
            a: {
              SyntheticEventCtor = "mouseover" === domEventName || "pointerover" === domEventName;
              reactName = "mouseout" === domEventName || "pointerout" === domEventName;
              if (SyntheticEventCtor && nativeEvent !== currentReplayingEvent && (reactEventType = nativeEvent.relatedTarget || nativeEvent.fromElement) && (getClosestInstanceFromNode(reactEventType) || reactEventType[internalContainerInstanceKey]))
                break a;
              if (reactName || SyntheticEventCtor) {
                reactEventType = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget : (SyntheticEventCtor = nativeEventTarget.ownerDocument) ? SyntheticEventCtor.defaultView || SyntheticEventCtor.parentWindow : window;
                if (reactName) {
                  if (SyntheticEventCtor = nativeEvent.relatedTarget || nativeEvent.toElement, reactName = targetInst, SyntheticEventCtor = SyntheticEventCtor ? getClosestInstanceFromNode(SyntheticEventCtor) : null, null !== SyntheticEventCtor && (accumulateTargetOnly = getNearestMountedFiber(SyntheticEventCtor), inCapturePhase = SyntheticEventCtor.tag, SyntheticEventCtor !== accumulateTargetOnly || 5 !== inCapturePhase && 27 !== inCapturePhase && 6 !== inCapturePhase))
                    SyntheticEventCtor = null;
                } else reactName = null, SyntheticEventCtor = targetInst;
                if (reactName !== SyntheticEventCtor) {
                  inCapturePhase = SyntheticMouseEvent;
                  _instance = "onMouseLeave";
                  reactEventName = "onMouseEnter";
                  instance = "mouse";
                  if ("pointerout" === domEventName || "pointerover" === domEventName)
                    inCapturePhase = SyntheticPointerEvent, _instance = "onPointerLeave", reactEventName = "onPointerEnter", instance = "pointer";
                  accumulateTargetOnly = null == reactName ? reactEventType : getNodeFromInstance(reactName);
                  lastHostComponent = null == SyntheticEventCtor ? reactEventType : getNodeFromInstance(SyntheticEventCtor);
                  reactEventType = new inCapturePhase(
                    _instance,
                    instance + "leave",
                    reactName,
                    nativeEvent,
                    nativeEventTarget
                  );
                  reactEventType.target = accumulateTargetOnly;
                  reactEventType.relatedTarget = lastHostComponent;
                  _instance = null;
                  getClosestInstanceFromNode(nativeEventTarget) === targetInst && (inCapturePhase = new inCapturePhase(
                    reactEventName,
                    instance + "enter",
                    SyntheticEventCtor,
                    nativeEvent,
                    nativeEventTarget
                  ), inCapturePhase.target = lastHostComponent, inCapturePhase.relatedTarget = accumulateTargetOnly, _instance = inCapturePhase);
                  accumulateTargetOnly = _instance;
                  inCapturePhase = reactName && SyntheticEventCtor ? getLowestCommonAncestor(
                    reactName,
                    SyntheticEventCtor,
                    getParent
                  ) : null;
                  null !== reactName && accumulateEnterLeaveListenersForEvent(
                    dispatchQueue,
                    reactEventType,
                    reactName,
                    inCapturePhase,
                    false
                  );
                  null !== SyntheticEventCtor && null !== accumulateTargetOnly && accumulateEnterLeaveListenersForEvent(
                    dispatchQueue,
                    accumulateTargetOnly,
                    SyntheticEventCtor,
                    inCapturePhase,
                    true
                  );
                }
              }
            }
            a: {
              reactName = targetInst ? getNodeFromInstance(targetInst) : window;
              SyntheticEventCtor = reactName.nodeName && reactName.nodeName.toLowerCase();
              if ("select" === SyntheticEventCtor || "input" === SyntheticEventCtor && "file" === reactName.type)
                var getTargetInstFunc = getTargetInstForChangeEvent;
              else if (isTextInputElement(reactName))
                if (isInputEventSupported)
                  getTargetInstFunc = getTargetInstForInputOrChangeEvent;
                else {
                  getTargetInstFunc = getTargetInstForInputEventPolyfill;
                  var handleEventFunc = handleEventsForInputEventPolyfill;
                }
              else
                SyntheticEventCtor = reactName.nodeName, !SyntheticEventCtor || "input" !== SyntheticEventCtor.toLowerCase() || "checkbox" !== reactName.type && "radio" !== reactName.type ? targetInst && isCustomElement(targetInst.elementType) && (getTargetInstFunc = getTargetInstForChangeEvent) : getTargetInstFunc = getTargetInstForClickEvent;
              if (getTargetInstFunc && (getTargetInstFunc = getTargetInstFunc(domEventName, targetInst))) {
                createAndAccumulateChangeEvent(
                  dispatchQueue,
                  getTargetInstFunc,
                  nativeEvent,
                  nativeEventTarget
                );
                break a;
              }
              handleEventFunc && handleEventFunc(domEventName, reactName, targetInst);
            }
            handleEventFunc = targetInst ? getNodeFromInstance(targetInst) : window;
            switch (domEventName) {
              case "focusin":
                if (isTextInputElement(handleEventFunc) || "true" === handleEventFunc.contentEditable)
                  activeElement = handleEventFunc, activeElementInst = targetInst, lastSelection = null;
                break;
              case "focusout":
                lastSelection = activeElementInst = activeElement = null;
                break;
              case "mousedown":
                mouseDown = true;
                break;
              case "contextmenu":
              case "mouseup":
              case "dragend":
                mouseDown = false;
                constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
                break;
              case "selectionchange":
                if (skipSelectionChangeEvent) break;
              case "keydown":
              case "keyup":
                constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
            }
            var fallbackData;
            if (canUseCompositionEvent)
              b: {
                switch (domEventName) {
                  case "compositionstart":
                    var eventType = "onCompositionStart";
                    break b;
                  case "compositionend":
                    eventType = "onCompositionEnd";
                    break b;
                  case "compositionupdate":
                    eventType = "onCompositionUpdate";
                    break b;
                }
                eventType = void 0;
              }
            else
              isComposing ? isFallbackCompositionEnd(domEventName, nativeEvent) && (eventType = "onCompositionEnd") : "keydown" === domEventName && 229 === nativeEvent.keyCode && (eventType = "onCompositionStart");
            eventType && (useFallbackCompositionData && "ko" !== nativeEvent.locale && (isComposing || "onCompositionStart" !== eventType ? "onCompositionEnd" === eventType && isComposing && (fallbackData = getData()) : (root = nativeEventTarget, startText = "value" in root ? root.value : root.textContent, isComposing = true)), handleEventFunc = accumulateTwoPhaseListeners(targetInst, eventType), 0 < handleEventFunc.length && (eventType = new SyntheticCompositionEvent(
              eventType,
              domEventName,
              null,
              nativeEvent,
              nativeEventTarget
            ), dispatchQueue.push({ event: eventType, listeners: handleEventFunc }), fallbackData ? eventType.data = fallbackData : (fallbackData = getDataFromCustomEvent(nativeEvent), null !== fallbackData && (eventType.data = fallbackData))));
            if (fallbackData = canUseTextInputEvent ? getNativeBeforeInputChars(domEventName, nativeEvent) : getFallbackBeforeInputChars(domEventName, nativeEvent))
              eventType = accumulateTwoPhaseListeners(targetInst, "onBeforeInput"), 0 < eventType.length && (handleEventFunc = new SyntheticCompositionEvent(
                "onBeforeInput",
                "beforeinput",
                null,
                nativeEvent,
                nativeEventTarget
              ), dispatchQueue.push({
                event: handleEventFunc,
                listeners: eventType
              }), handleEventFunc.data = fallbackData);
            extractEvents$1(
              dispatchQueue,
              domEventName,
              targetInst,
              nativeEvent,
              nativeEventTarget
            );
          }
          processDispatchQueue(dispatchQueue, eventSystemFlags);
        });
      }
      function createDispatchListener(instance, listener, currentTarget) {
        return {
          instance,
          listener,
          currentTarget
        };
      }
      function accumulateTwoPhaseListeners(targetFiber, reactName) {
        for (var captureName = reactName + "Capture", listeners = []; null !== targetFiber; ) {
          var _instance2 = targetFiber, stateNode = _instance2.stateNode;
          _instance2 = _instance2.tag;
          5 !== _instance2 && 26 !== _instance2 && 27 !== _instance2 || null === stateNode || (_instance2 = getListener(targetFiber, captureName), null != _instance2 && listeners.unshift(
            createDispatchListener(targetFiber, _instance2, stateNode)
          ), _instance2 = getListener(targetFiber, reactName), null != _instance2 && listeners.push(
            createDispatchListener(targetFiber, _instance2, stateNode)
          ));
          if (3 === targetFiber.tag) return listeners;
          targetFiber = targetFiber.return;
        }
        return [];
      }
      function getParent(inst) {
        if (null === inst) return null;
        do
          inst = inst.return;
        while (inst && 5 !== inst.tag && 27 !== inst.tag);
        return inst ? inst : null;
      }
      function accumulateEnterLeaveListenersForEvent(dispatchQueue, event, target, common, inCapturePhase) {
        for (var registrationName = event._reactName, listeners = []; null !== target && target !== common; ) {
          var _instance3 = target, alternate = _instance3.alternate, stateNode = _instance3.stateNode;
          _instance3 = _instance3.tag;
          if (null !== alternate && alternate === common) break;
          5 !== _instance3 && 26 !== _instance3 && 27 !== _instance3 || null === stateNode || (alternate = stateNode, inCapturePhase ? (stateNode = getListener(target, registrationName), null != stateNode && listeners.unshift(
            createDispatchListener(target, stateNode, alternate)
          )) : inCapturePhase || (stateNode = getListener(target, registrationName), null != stateNode && listeners.push(
            createDispatchListener(target, stateNode, alternate)
          )));
          target = target.return;
        }
        0 !== listeners.length && dispatchQueue.push({ event, listeners });
      }
      var NORMALIZE_NEWLINES_REGEX = /\r\n?/g;
      var NORMALIZE_NULL_AND_REPLACEMENT_REGEX = /\u0000|\uFFFD/g;
      function normalizeMarkupForTextOrAttribute(markup) {
        return ("string" === typeof markup ? markup : "" + markup).replace(NORMALIZE_NEWLINES_REGEX, "\n").replace(NORMALIZE_NULL_AND_REPLACEMENT_REGEX, "");
      }
      function checkForUnmatchedText(serverText, clientText) {
        clientText = normalizeMarkupForTextOrAttribute(clientText);
        return normalizeMarkupForTextOrAttribute(serverText) === clientText ? true : false;
      }
      function setProp(domElement, tag, key, value, props, prevValue) {
        switch (key) {
          case "children":
            if ("string" === typeof value)
              "body" === tag || "textarea" === tag && "" === value || setTextContent(domElement, value);
            else if ("number" === typeof value || "bigint" === typeof value)
              "body" !== tag && setTextContent(domElement, "" + value);
            else return;
            break;
          case "className":
            setValueForKnownAttribute(domElement, "class", value);
            break;
          case "tabIndex":
            setValueForKnownAttribute(domElement, "tabindex", value);
            break;
          case "dir":
          case "role":
          case "viewBox":
          case "width":
          case "height":
            setValueForKnownAttribute(domElement, key, value);
            break;
          case "style":
            setValueForStyles(domElement, value, prevValue);
            return;
          case "data":
            if ("object" !== tag) {
              setValueForKnownAttribute(domElement, "data", value);
              break;
            }
          case "src":
          case "href":
            if ("" === value && ("a" !== tag || "href" !== key)) {
              domElement.removeAttribute(key);
              break;
            }
            if (null == value || "function" === typeof value || "symbol" === typeof value || "boolean" === typeof value) {
              domElement.removeAttribute(key);
              break;
            }
            value = sanitizeURL(value);
            domElement.setAttribute(key, value);
            break;
          case "action":
          case "formAction":
            if ("function" === typeof value) {
              domElement.setAttribute(
                key,
                "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
              );
              break;
            } else
              "function" === typeof prevValue && ("formAction" === key ? ("input" !== tag && setProp(domElement, tag, "name", props.name, props, null), setProp(
                domElement,
                tag,
                "formEncType",
                props.formEncType,
                props,
                null
              ), setProp(
                domElement,
                tag,
                "formMethod",
                props.formMethod,
                props,
                null
              ), setProp(
                domElement,
                tag,
                "formTarget",
                props.formTarget,
                props,
                null
              )) : (setProp(domElement, tag, "encType", props.encType, props, null), setProp(domElement, tag, "method", props.method, props, null), setProp(domElement, tag, "target", props.target, props, null)));
            if (null == value || "symbol" === typeof value || "boolean" === typeof value) {
              domElement.removeAttribute(key);
              break;
            }
            value = sanitizeURL(value);
            domElement.setAttribute(key, value);
            break;
          case "onClick":
            null != value && (domElement.onclick = noop$1);
            return;
          case "onScroll":
            null != value && listenToNonDelegatedEvent("scroll", domElement);
            return;
          case "onScrollEnd":
            null != value && listenToNonDelegatedEvent("scrollend", domElement);
            return;
          case "dangerouslySetInnerHTML":
            if (null != value) {
              if ("object" !== typeof value || !("__html" in value))
                throw Error(formatProdErrorMessage(61));
              key = value.__html;
              if (null != key) {
                if (null != props.children) throw Error(formatProdErrorMessage(60));
                (null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
              }
            }
            break;
          case "multiple":
            domElement.multiple = value && "function" !== typeof value && "symbol" !== typeof value;
            break;
          case "muted":
            domElement.muted = value && "function" !== typeof value && "symbol" !== typeof value;
            break;
          case "suppressContentEditableWarning":
          case "suppressHydrationWarning":
          case "defaultValue":
          case "defaultChecked":
          case "innerHTML":
          case "ref":
            break;
          case "autoFocus":
            break;
          case "xlinkHref":
            if (null == value || "function" === typeof value || "boolean" === typeof value || "symbol" === typeof value) {
              domElement.removeAttribute("xlink:href");
              break;
            }
            key = sanitizeURL(value);
            domElement.setAttributeNS(
              "http://www.w3.org/1999/xlink",
              "xlink:href",
              key
            );
            break;
          case "contentEditable":
          case "spellCheck":
          case "draggable":
          case "value":
          case "autoReverse":
          case "externalResourcesRequired":
          case "focusable":
          case "preserveAlpha":
            null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
            break;
          case "inert":
          case "allowFullScreen":
          case "async":
          case "autoPlay":
          case "controls":
          case "credentialless":
          case "default":
          case "defer":
          case "disabled":
          case "disablePictureInPicture":
          case "disableRemotePlayback":
          case "formNoValidate":
          case "hidden":
          case "loop":
          case "noModule":
          case "noValidate":
          case "open":
          case "playsInline":
          case "readOnly":
          case "required":
          case "reversed":
          case "scoped":
          case "seamless":
          case "itemScope":
            value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, "") : domElement.removeAttribute(key);
            break;
          case "capture":
          case "download":
            true === value ? domElement.setAttribute(key, "") : false !== value && null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
            break;
          case "cols":
          case "rows":
          case "size":
          case "span":
            null != value && "function" !== typeof value && "symbol" !== typeof value && !isNaN(value) && 1 <= value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
            break;
          case "rowSpan":
          case "start":
            null == value || "function" === typeof value || "symbol" === typeof value || isNaN(value) ? domElement.removeAttribute(key) : domElement.setAttribute(key, value);
            break;
          case "popover":
            listenToNonDelegatedEvent("beforetoggle", domElement);
            listenToNonDelegatedEvent("toggle", domElement);
            setValueForAttribute(domElement, "popover", value);
            break;
          case "xlinkActuate":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/1999/xlink",
              "xlink:actuate",
              value
            );
            break;
          case "xlinkArcrole":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/1999/xlink",
              "xlink:arcrole",
              value
            );
            break;
          case "xlinkRole":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/1999/xlink",
              "xlink:role",
              value
            );
            break;
          case "xlinkShow":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/1999/xlink",
              "xlink:show",
              value
            );
            break;
          case "xlinkTitle":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/1999/xlink",
              "xlink:title",
              value
            );
            break;
          case "xlinkType":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/1999/xlink",
              "xlink:type",
              value
            );
            break;
          case "xmlBase":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/XML/1998/namespace",
              "xml:base",
              value
            );
            break;
          case "xmlLang":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/XML/1998/namespace",
              "xml:lang",
              value
            );
            break;
          case "xmlSpace":
            setValueForNamespacedAttribute(
              domElement,
              "http://www.w3.org/XML/1998/namespace",
              "xml:space",
              value
            );
            break;
          case "is":
            setValueForAttribute(domElement, "is", value);
            break;
          case "innerText":
          case "textContent":
            return;
          default:
            if (!(2 < key.length) || "o" !== key[0] && "O" !== key[0] || "n" !== key[1] && "N" !== key[1])
              key = aliases.get(key) || key, setValueForAttribute(domElement, key, value);
            else return;
        }
        viewTransitionMutationContext = true;
      }
      function setPropOnCustomElement(domElement, tag, key, value, props, prevValue) {
        switch (key) {
          case "style":
            setValueForStyles(domElement, value, prevValue);
            return;
          case "dangerouslySetInnerHTML":
            if (null != value) {
              if ("object" !== typeof value || !("__html" in value))
                throw Error(formatProdErrorMessage(61));
              key = value.__html;
              if (null != key) {
                if (null != props.children) throw Error(formatProdErrorMessage(60));
                (null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
              }
            }
            break;
          case "children":
            if ("string" === typeof value) setTextContent(domElement, value);
            else if ("number" === typeof value || "bigint" === typeof value)
              setTextContent(domElement, "" + value);
            else return;
            break;
          case "onScroll":
            null != value && listenToNonDelegatedEvent("scroll", domElement);
            return;
          case "onScrollEnd":
            null != value && listenToNonDelegatedEvent("scrollend", domElement);
            return;
          case "onClick":
            null != value && (domElement.onclick = noop$1);
            return;
          case "suppressContentEditableWarning":
          case "suppressHydrationWarning":
          case "innerHTML":
          case "ref":
            return;
          case "innerText":
          case "textContent":
            return;
          default:
            if (!registrationNameDependencies.hasOwnProperty(key))
              a: {
                if ("o" === key[0] && "n" === key[1] && (props = key.endsWith("Capture"), prevValue = key.slice(2, props ? key.length - 7 : void 0), tag = domElement[internalPropsKey] || null, tag = null != tag ? tag[key] : null, "function" === typeof tag && domElement.removeEventListener(prevValue, tag, props), "function" === typeof value)) {
                  "function" !== typeof tag && null !== tag && (key in domElement ? domElement[key] = null : domElement.hasAttribute(key) && domElement.removeAttribute(key));
                  domElement.addEventListener(prevValue, value, props);
                  break a;
                }
                viewTransitionMutationContext = true;
                key in domElement ? domElement[key] = value : true === value ? domElement.setAttribute(key, "") : setValueForAttribute(domElement, key, value);
              }
            return;
        }
        viewTransitionMutationContext = true;
      }
      function setInitialProperties(domElement, tag, props) {
        switch (tag) {
          case "div":
          case "span":
          case "svg":
          case "path":
          case "a":
          case "g":
          case "p":
          case "li":
            break;
          case "img":
            listenToNonDelegatedEvent("error", domElement);
            listenToNonDelegatedEvent("load", domElement);
            var hasSrc = false, hasSrcSet = false, propKey;
            for (propKey in props)
              if (props.hasOwnProperty(propKey)) {
                var propValue = props[propKey];
                if (null != propValue)
                  switch (propKey) {
                    case "src":
                      hasSrc = true;
                      break;
                    case "srcSet":
                      hasSrcSet = true;
                      break;
                    case "children":
                    case "dangerouslySetInnerHTML":
                      throw Error(formatProdErrorMessage(137, tag));
                    default:
                      setProp(domElement, tag, propKey, propValue, props, null);
                  }
              }
            hasSrcSet && setProp(domElement, tag, "srcSet", props.srcSet, props, null);
            hasSrc && setProp(domElement, tag, "src", props.src, props, null);
            return;
          case "input":
            listenToNonDelegatedEvent("invalid", domElement);
            var defaultValue = propKey = propValue = hasSrcSet = null, checked = null, defaultChecked = null;
            for (hasSrc in props)
              if (props.hasOwnProperty(hasSrc)) {
                var propValue$204 = props[hasSrc];
                if (null != propValue$204)
                  switch (hasSrc) {
                    case "name":
                      hasSrcSet = propValue$204;
                      break;
                    case "type":
                      propValue = propValue$204;
                      break;
                    case "checked":
                      checked = propValue$204;
                      break;
                    case "defaultChecked":
                      defaultChecked = propValue$204;
                      break;
                    case "value":
                      propKey = propValue$204;
                      break;
                    case "defaultValue":
                      defaultValue = propValue$204;
                      break;
                    case "children":
                    case "dangerouslySetInnerHTML":
                      if (null != propValue$204)
                        throw Error(formatProdErrorMessage(137, tag));
                      break;
                    default:
                      setProp(domElement, tag, hasSrc, propValue$204, props, null);
                  }
              }
            initInput(
              domElement,
              propKey,
              defaultValue,
              checked,
              defaultChecked,
              propValue,
              hasSrcSet,
              false
            );
            return;
          case "select":
            listenToNonDelegatedEvent("invalid", domElement);
            hasSrc = propValue = propKey = null;
            for (hasSrcSet in props)
              if (props.hasOwnProperty(hasSrcSet) && (defaultValue = props[hasSrcSet], null != defaultValue))
                switch (hasSrcSet) {
                  case "value":
                    propKey = defaultValue;
                    break;
                  case "defaultValue":
                    propValue = defaultValue;
                    break;
                  case "multiple":
                    hasSrc = defaultValue;
                  default:
                    setProp(domElement, tag, hasSrcSet, defaultValue, props, null);
                }
            tag = propKey;
            props = propValue;
            domElement.multiple = !!hasSrc;
            null != tag ? updateOptions(domElement, !!hasSrc, tag, false) : null != props && updateOptions(domElement, !!hasSrc, props, true);
            return;
          case "textarea":
            listenToNonDelegatedEvent("invalid", domElement);
            propKey = hasSrcSet = hasSrc = null;
            for (propValue in props)
              if (props.hasOwnProperty(propValue) && (defaultValue = props[propValue], null != defaultValue))
                switch (propValue) {
                  case "value":
                    hasSrc = defaultValue;
                    break;
                  case "defaultValue":
                    hasSrcSet = defaultValue;
                    break;
                  case "children":
                    propKey = defaultValue;
                    break;
                  case "dangerouslySetInnerHTML":
                    if (null != defaultValue) throw Error(formatProdErrorMessage(91));
                    break;
                  default:
                    setProp(domElement, tag, propValue, defaultValue, props, null);
                }
            initTextarea(domElement, hasSrc, hasSrcSet, propKey);
            return;
          case "option":
            for (checked in props)
              if (props.hasOwnProperty(checked) && (hasSrc = props[checked], null != hasSrc))
                switch (checked) {
                  case "selected":
                    domElement.selected = hasSrc && "function" !== typeof hasSrc && "symbol" !== typeof hasSrc;
                    break;
                  default:
                    setProp(domElement, tag, checked, hasSrc, props, null);
                }
            return;
          case "dialog":
            listenToNonDelegatedEvent("beforetoggle", domElement);
            listenToNonDelegatedEvent("toggle", domElement);
            listenToNonDelegatedEvent("cancel", domElement);
            listenToNonDelegatedEvent("close", domElement);
            break;
          case "iframe":
          case "object":
            listenToNonDelegatedEvent("load", domElement);
            break;
          case "video":
          case "audio":
            for (hasSrc = 0; hasSrc < mediaEventTypes.length; hasSrc++)
              listenToNonDelegatedEvent(mediaEventTypes[hasSrc], domElement);
            break;
          case "image":
            listenToNonDelegatedEvent("error", domElement);
            listenToNonDelegatedEvent("load", domElement);
            break;
          case "details":
            listenToNonDelegatedEvent("toggle", domElement);
            break;
          case "embed":
          case "source":
          case "link":
            listenToNonDelegatedEvent("error", domElement), listenToNonDelegatedEvent("load", domElement);
          case "area":
          case "base":
          case "br":
          case "col":
          case "hr":
          case "keygen":
          case "meta":
          case "param":
          case "track":
          case "wbr":
          case "menuitem":
            for (defaultChecked in props)
              if (props.hasOwnProperty(defaultChecked) && (hasSrc = props[defaultChecked], null != hasSrc))
                switch (defaultChecked) {
                  case "children":
                  case "dangerouslySetInnerHTML":
                    throw Error(formatProdErrorMessage(137, tag));
                  default:
                    setProp(domElement, tag, defaultChecked, hasSrc, props, null);
                }
            return;
          default:
            if (isCustomElement(tag)) {
              for (propValue$204 in props)
                props.hasOwnProperty(propValue$204) && (hasSrc = props[propValue$204], void 0 !== hasSrc && setPropOnCustomElement(
                  domElement,
                  tag,
                  propValue$204,
                  hasSrc,
                  props,
                  void 0
                ));
              return;
            }
        }
        for (defaultValue in props)
          props.hasOwnProperty(defaultValue) && (hasSrc = props[defaultValue], null != hasSrc && setProp(domElement, tag, defaultValue, hasSrc, props, null));
      }
      var emptyProps = {};
      function updateProperties(domElement, tag, lastProps, nextProps) {
        switch (tag) {
          case "div":
          case "span":
          case "svg":
          case "path":
          case "a":
          case "g":
          case "p":
          case "li":
            break;
          case "input":
            var name = null, type = null, value = null, defaultValue = null, lastDefaultValue = null, checked = null, defaultChecked = null;
            for (propKey in lastProps) {
              var lastProp = lastProps[propKey];
              if (lastProps.hasOwnProperty(propKey) && null != lastProp)
                switch (propKey) {
                  case "checked":
                    break;
                  case "value":
                    break;
                  case "defaultValue":
                    lastDefaultValue = lastProp;
                  default:
                    nextProps.hasOwnProperty(propKey) || setProp(domElement, tag, propKey, null, nextProps, lastProp);
                }
            }
            for (var propKey$221 in nextProps) {
              var propKey = nextProps[propKey$221];
              lastProp = lastProps[propKey$221];
              if (nextProps.hasOwnProperty(propKey$221) && (null != propKey || null != lastProp))
                switch (propKey$221) {
                  case "type":
                    propKey !== lastProp && (viewTransitionMutationContext = true);
                    type = propKey;
                    break;
                  case "name":
                    propKey !== lastProp && (viewTransitionMutationContext = true);
                    name = propKey;
                    break;
                  case "checked":
                    propKey !== lastProp && (viewTransitionMutationContext = true);
                    checked = propKey;
                    break;
                  case "defaultChecked":
                    propKey !== lastProp && (viewTransitionMutationContext = true);
                    defaultChecked = propKey;
                    break;
                  case "value":
                    propKey !== lastProp && (viewTransitionMutationContext = true);
                    value = propKey;
                    break;
                  case "defaultValue":
                    propKey !== lastProp && (viewTransitionMutationContext = true);
                    defaultValue = propKey;
                    break;
                  case "children":
                  case "dangerouslySetInnerHTML":
                    if (null != propKey)
                      throw Error(formatProdErrorMessage(137, tag));
                    break;
                  default:
                    propKey !== lastProp && setProp(
                      domElement,
                      tag,
                      propKey$221,
                      propKey,
                      nextProps,
                      lastProp
                    );
                }
            }
            updateInput(
              domElement,
              value,
              defaultValue,
              lastDefaultValue,
              checked,
              defaultChecked,
              type,
              name
            );
            return;
          case "select":
            propKey = value = defaultValue = propKey$221 = null;
            for (type in lastProps)
              if (lastDefaultValue = lastProps[type], lastProps.hasOwnProperty(type) && null != lastDefaultValue)
                switch (type) {
                  case "value":
                    break;
                  case "multiple":
                    propKey = lastDefaultValue;
                  default:
                    nextProps.hasOwnProperty(type) || setProp(
                      domElement,
                      tag,
                      type,
                      null,
                      nextProps,
                      lastDefaultValue
                    );
                }
            for (name in nextProps)
              if (type = nextProps[name], lastDefaultValue = lastProps[name], nextProps.hasOwnProperty(name) && (null != type || null != lastDefaultValue))
                switch (name) {
                  case "value":
                    type !== lastDefaultValue && (viewTransitionMutationContext = true);
                    propKey$221 = type;
                    break;
                  case "defaultValue":
                    type !== lastDefaultValue && (viewTransitionMutationContext = true);
                    defaultValue = type;
                    break;
                  case "multiple":
                    type !== lastDefaultValue && (viewTransitionMutationContext = true), value = type;
                  default:
                    type !== lastDefaultValue && setProp(
                      domElement,
                      tag,
                      name,
                      type,
                      nextProps,
                      lastDefaultValue
                    );
                }
            tag = defaultValue;
            lastProps = value;
            nextProps = propKey;
            null != propKey$221 ? updateOptions(domElement, !!lastProps, propKey$221, false) : !!nextProps !== !!lastProps && (null != tag ? updateOptions(domElement, !!lastProps, tag, true) : updateOptions(domElement, !!lastProps, lastProps ? [] : "", false));
            return;
          case "textarea":
            propKey = propKey$221 = null;
            for (defaultValue in lastProps)
              if (name = lastProps[defaultValue], lastProps.hasOwnProperty(defaultValue) && null != name && !nextProps.hasOwnProperty(defaultValue))
                switch (defaultValue) {
                  case "value":
                    break;
                  case "children":
                    break;
                  default:
                    setProp(domElement, tag, defaultValue, null, nextProps, name);
                }
            for (value in nextProps)
              if (name = nextProps[value], type = lastProps[value], nextProps.hasOwnProperty(value) && (null != name || null != type))
                switch (value) {
                  case "value":
                    name !== type && (viewTransitionMutationContext = true);
                    propKey$221 = name;
                    break;
                  case "defaultValue":
                    name !== type && (viewTransitionMutationContext = true);
                    propKey = name;
                    break;
                  case "children":
                    break;
                  case "dangerouslySetInnerHTML":
                    if (null != name) throw Error(formatProdErrorMessage(91));
                    break;
                  default:
                    name !== type && setProp(domElement, tag, value, name, nextProps, type);
                }
            updateTextarea(domElement, propKey$221, propKey);
            return;
          case "option":
            for (var propKey$237 in lastProps)
              if (propKey$221 = lastProps[propKey$237], lastProps.hasOwnProperty(propKey$237) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$237))
                switch (propKey$237) {
                  case "selected":
                    domElement.selected = false;
                    break;
                  default:
                    setProp(
                      domElement,
                      tag,
                      propKey$237,
                      null,
                      nextProps,
                      propKey$221
                    );
                }
            for (lastDefaultValue in nextProps)
              if (propKey$221 = nextProps[lastDefaultValue], propKey = lastProps[lastDefaultValue], nextProps.hasOwnProperty(lastDefaultValue) && propKey$221 !== propKey && (null != propKey$221 || null != propKey))
                switch (lastDefaultValue) {
                  case "selected":
                    propKey$221 !== propKey && (viewTransitionMutationContext = true);
                    domElement.selected = propKey$221 && "function" !== typeof propKey$221 && "symbol" !== typeof propKey$221;
                    break;
                  default:
                    setProp(
                      domElement,
                      tag,
                      lastDefaultValue,
                      propKey$221,
                      nextProps,
                      propKey
                    );
                }
            return;
          case "img":
          case "link":
          case "area":
          case "base":
          case "br":
          case "col":
          case "embed":
          case "hr":
          case "keygen":
          case "meta":
          case "param":
          case "source":
          case "track":
          case "wbr":
          case "menuitem":
            for (var propKey$242 in lastProps)
              propKey$221 = lastProps[propKey$242], lastProps.hasOwnProperty(propKey$242) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$242) && setProp(domElement, tag, propKey$242, null, nextProps, propKey$221);
            for (checked in nextProps)
              if (propKey$221 = nextProps[checked], propKey = lastProps[checked], nextProps.hasOwnProperty(checked) && propKey$221 !== propKey && (null != propKey$221 || null != propKey))
                switch (checked) {
                  case "children":
                  case "dangerouslySetInnerHTML":
                    if (null != propKey$221)
                      throw Error(formatProdErrorMessage(137, tag));
                    break;
                  default:
                    setProp(
                      domElement,
                      tag,
                      checked,
                      propKey$221,
                      nextProps,
                      propKey
                    );
                }
            return;
          default:
            if (isCustomElement(tag)) {
              for (var propKey$247 in lastProps)
                propKey$221 = lastProps[propKey$247], lastProps.hasOwnProperty(propKey$247) && void 0 !== propKey$221 && !nextProps.hasOwnProperty(propKey$247) && setPropOnCustomElement(
                  domElement,
                  tag,
                  propKey$247,
                  void 0,
                  nextProps,
                  propKey$221
                );
              for (defaultChecked in nextProps)
                propKey$221 = nextProps[defaultChecked], propKey = lastProps[defaultChecked], !nextProps.hasOwnProperty(defaultChecked) || propKey$221 === propKey || void 0 === propKey$221 && void 0 === propKey || setPropOnCustomElement(
                  domElement,
                  tag,
                  defaultChecked,
                  propKey$221,
                  nextProps,
                  propKey
                );
              return;
            }
        }
        for (var propKey$252 in lastProps)
          propKey$221 = lastProps[propKey$252], lastProps.hasOwnProperty(propKey$252) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$252) && setProp(domElement, tag, propKey$252, null, nextProps, propKey$221);
        for (lastProp in nextProps)
          propKey$221 = nextProps[lastProp], propKey = lastProps[lastProp], !nextProps.hasOwnProperty(lastProp) || propKey$221 === propKey || null == propKey$221 && null == propKey || setProp(domElement, tag, lastProp, propKey$221, nextProps, propKey);
      }
      function isLikelyStaticResource(initiatorType) {
        switch (initiatorType) {
          case "css":
          case "script":
          case "font":
          case "img":
          case "image":
          case "input":
          case "link":
            return true;
          default:
            return false;
        }
      }
      function estimateBandwidth() {
        if ("function" === typeof performance.getEntriesByType) {
          for (var count = 0, bits = 0, resourceEntries = performance.getEntriesByType("resource"), i = 0; i < resourceEntries.length; i++) {
            var entry = resourceEntries[i], transferSize = entry.transferSize, initiatorType = entry.initiatorType, duration = entry.duration;
            if (transferSize && duration && isLikelyStaticResource(initiatorType)) {
              initiatorType = 0;
              duration = entry.responseEnd;
              for (i += 1; i < resourceEntries.length; i++) {
                var overlapEntry = resourceEntries[i], overlapStartTime = overlapEntry.startTime;
                if (overlapStartTime > duration) break;
                var overlapTransferSize = overlapEntry.transferSize, overlapInitiatorType = overlapEntry.initiatorType;
                overlapTransferSize && isLikelyStaticResource(overlapInitiatorType) && (overlapEntry = overlapEntry.responseEnd, initiatorType += overlapTransferSize * (overlapEntry < duration ? 1 : (duration - overlapStartTime) / (overlapEntry - overlapStartTime)));
              }
              --i;
              bits += 8 * (transferSize + initiatorType) / (entry.duration / 1e3);
              count++;
              if (10 < count) break;
            }
          }
          if (0 < count) return bits / count / 1e6;
        }
        return navigator.connection && (count = navigator.connection.downlink, "number" === typeof count) ? count : 5;
      }
      var eventsEnabled = null;
      var selectionInformation = null;
      function getOwnerDocumentFromRootContainer(rootContainerElement) {
        return 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
      }
      function getOwnHostContext(namespaceURI) {
        switch (namespaceURI) {
          case "http://www.w3.org/2000/svg":
            return 1;
          case "http://www.w3.org/1998/Math/MathML":
            return 2;
          default:
            return 0;
        }
      }
      function getChildHostContextProd(parentNamespace, type) {
        if (0 === parentNamespace)
          switch (type) {
            case "svg":
              return 1;
            case "math":
              return 2;
            default:
              return 0;
          }
        return 1 === parentNamespace && "foreignObject" === type ? 0 : parentNamespace;
      }
      function createHoistableInstance(type, props, rootContainerInstance, internalInstanceHandle) {
        rootContainerInstance = getOwnerDocumentFromRootContainer(
          rootContainerInstance
        ).createElement(type);
        rootContainerInstance[internalInstanceKey] = internalInstanceHandle;
        rootContainerInstance[internalPropsKey] = props;
        setInitialProperties(rootContainerInstance, type, props);
        markNodeAsHoistable(rootContainerInstance);
        return rootContainerInstance;
      }
      function shouldSetTextContent(type, props) {
        return "textarea" === type || "noscript" === type || "string" === typeof props.children || "number" === typeof props.children || "bigint" === typeof props.children || "object" === typeof props.dangerouslySetInnerHTML && null !== props.dangerouslySetInnerHTML && null != props.dangerouslySetInnerHTML.__html;
      }
      var currentPopstateTransitionEvent = null;
      function shouldAttemptEagerTransition() {
        var event = window.event;
        if (event && "popstate" === event.type) {
          if (event === currentPopstateTransitionEvent) return false;
          currentPopstateTransitionEvent = event;
          return true;
        }
        currentPopstateTransitionEvent = null;
        return false;
      }
      var scheduleTimeout = "function" === typeof setTimeout ? setTimeout : void 0;
      var cancelTimeout = "function" === typeof clearTimeout ? clearTimeout : void 0;
      var localPromise = "function" === typeof Promise ? Promise : void 0;
      var localRequestAnimationFrame = "function" === typeof requestAnimationFrame ? requestAnimationFrame : scheduleTimeout;
      var scheduleMicrotask = "function" === typeof queueMicrotask ? queueMicrotask : "undefined" !== typeof localPromise ? function(callback) {
        return localPromise.resolve(null).then(callback).catch(handleErrorInNextTick);
      } : scheduleTimeout;
      function handleErrorInNextTick(error) {
        setTimeout(function() {
          throw error;
        });
      }
      function isSingletonScope(type) {
        return "head" === type;
      }
      function clearHydrationBoundary(parentInstance, hydrationInstance) {
        var node = hydrationInstance, depth = 0;
        do {
          var nextNode = node.nextSibling;
          parentInstance.removeChild(node);
          if (nextNode && 8 === nextNode.nodeType)
            if (node = nextNode.data, "/$" === node || "/&" === node) {
              if (0 === depth) {
                parentInstance.removeChild(nextNode);
                retryIfBlockedOn(hydrationInstance);
                return;
              }
              depth--;
            } else if ("$" === node || "$?" === node || "$~" === node || "$!" === node || "&" === node)
              depth++;
            else if ("html" === node)
              clearSingletonPreambleContribution(
                parentInstance.ownerDocument.documentElement
              );
            else if ("head" === node) {
              node = parentInstance.ownerDocument.head;
              clearSingletonPreambleContribution(node);
              for (var node$jscomp$0 = node.firstChild; node$jscomp$0; ) {
                var nextNode$jscomp$0 = node$jscomp$0.nextSibling, nodeName = node$jscomp$0.nodeName;
                node$jscomp$0[internalHoistableMarker] || "SCRIPT" === nodeName || "STYLE" === nodeName || "LINK" === nodeName && "stylesheet" === node$jscomp$0.rel.toLowerCase() || node.removeChild(node$jscomp$0);
                node$jscomp$0 = nextNode$jscomp$0;
              }
            } else
              "body" === node && clearSingletonPreambleContribution(parentInstance.ownerDocument.body);
          node = nextNode;
        } while (node);
        retryIfBlockedOn(hydrationInstance);
      }
      function hideOrUnhideDehydratedBoundary(suspenseInstance, isHidden) {
        var node = suspenseInstance;
        suspenseInstance = 0;
        do {
          var nextNode = node.nextSibling;
          1 === node.nodeType ? isHidden ? (node._stashedDisplay = node.style.display, node.style.display = "none") : (node.style.display = node._stashedDisplay || "", "" === node.getAttribute("style") && node.removeAttribute("style")) : 3 === node.nodeType && (isHidden ? (node._stashedText = node.nodeValue, node.nodeValue = "") : node.nodeValue = node._stashedText || "");
          if (nextNode && 8 === nextNode.nodeType)
            if (node = nextNode.data, "/$" === node)
              if (0 === suspenseInstance) break;
              else suspenseInstance--;
            else
              "$" !== node && "$?" !== node && "$~" !== node && "$!" !== node || suspenseInstance++;
          node = nextNode;
        } while (node);
      }
      function applyViewTransitionName(instance, name, className) {
        name = CSS.escape(name) !== name ? "r-" + btoa(name).replace(/=/g, "") : name;
        instance.style.viewTransitionName = name;
        null != className && (instance.style.viewTransitionClass = className);
        className = getComputedStyle(instance);
        if ("inline" === className.display) {
          name = instance.getClientRects();
          if (1 === name.length) var JSCompiler_inline_result = 1;
          else
            for (var i = JSCompiler_inline_result = 0; i < name.length; i++) {
              var rect = name[i];
              0 < rect.width && 0 < rect.height && JSCompiler_inline_result++;
            }
          1 === JSCompiler_inline_result && (instance = instance.style, instance.display = 1 === name.length ? "inline-block" : "block", instance.marginTop = "-" + className.paddingTop, instance.marginBottom = "-" + className.paddingBottom);
        }
      }
      function restoreViewTransitionName(instance, props) {
        instance = instance.style;
        props = props.style;
        var viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionName") ? props.viewTransitionName : props.hasOwnProperty("view-transition-name") ? props["view-transition-name"] : null : null;
        instance.viewTransitionName = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
        viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionClass") ? props.viewTransitionClass : props.hasOwnProperty("view-transition-class") ? props["view-transition-class"] : null : null;
        instance.viewTransitionClass = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
        "inline-block" === instance.display && (null == props ? instance.display = instance.margin = "" : (viewTransitionName = props.display, instance.display = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, viewTransitionName = props.margin, null != viewTransitionName ? instance.margin = viewTransitionName : (viewTransitionName = props.hasOwnProperty("marginTop") ? props.marginTop : props["margin-top"], instance.marginTop = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, props = props.hasOwnProperty("marginBottom") ? props.marginBottom : props["margin-bottom"], instance.marginBottom = null == props || "boolean" === typeof props ? "" : props)));
      }
      function createMeasurement(rect, computedStyle, element) {
        element = element.ownerDocument.defaultView;
        return {
          rect,
          abs: "absolute" === computedStyle.position || "fixed" === computedStyle.position,
          clip: "none" !== computedStyle.clipPath || "visible" !== computedStyle.overflow || "none" !== computedStyle.filter || "none" !== computedStyle.mask || "none" !== computedStyle.mask || "0px" !== computedStyle.borderRadius,
          view: 0 <= rect.bottom && 0 <= rect.right && rect.top <= element.innerHeight && rect.left <= element.innerWidth
        };
      }
      function measureInstance(instance) {
        var rect = instance.getBoundingClientRect(), computedStyle = getComputedStyle(instance);
        return createMeasurement(rect, computedStyle, instance);
      }
      function measureClonedInstance(instance) {
        var measuredRect = instance.getBoundingClientRect();
        measuredRect = new DOMRect(
          measuredRect.x + 2e4,
          measuredRect.y + 2e4,
          measuredRect.width,
          measuredRect.height
        );
        var computedStyle = getComputedStyle(instance);
        return createMeasurement(measuredRect, computedStyle, instance);
      }
      function forceLayout(ownerDocument) {
        return ownerDocument.documentElement.clientHeight;
      }
      function waitForImageToLoad(resolve) {
        this.addEventListener("load", resolve);
        this.addEventListener("error", resolve);
      }
      function startViewTransition(suspendedState, rootContainer, transitionTypes, mutationCallback, layoutCallback, afterMutationCallback, spawnedWorkCallback, passiveCallback, errorCallback) {
        var ownerDocument = 9 === rootContainer.nodeType ? rootContainer : rootContainer.ownerDocument;
        try {
          var transition = ownerDocument.startViewTransition({
            update: function() {
              var ownerWindow = ownerDocument.defaultView, pendingNavigation = ownerWindow.navigation && ownerWindow.navigation.transition, previousFontLoadingStatus = ownerDocument.fonts.status;
              mutationCallback();
              var blockingPromises = [];
              "loaded" === previousFontLoadingStatus && (forceLayout(ownerDocument), "loading" === ownerDocument.fonts.status && blockingPromises.push(ownerDocument.fonts.ready));
              previousFontLoadingStatus = blockingPromises.length;
              if (null !== suspendedState)
                for (var suspenseyImages = suspendedState.suspenseyImages, imgBytes = 0, i = 0; i < suspenseyImages.length; i++) {
                  var suspenseyImage = suspenseyImages[i];
                  if (!suspenseyImage.complete) {
                    var rect = suspenseyImage.getBoundingClientRect();
                    if (0 < rect.bottom && 0 < rect.right && rect.top < ownerWindow.innerHeight && rect.left < ownerWindow.innerWidth) {
                      imgBytes += estimateImageBytes(suspenseyImage);
                      if (imgBytes > estimatedBytesWithinLimit) {
                        blockingPromises.length = previousFontLoadingStatus;
                        break;
                      }
                      suspenseyImage = new Promise(
                        waitForImageToLoad.bind(suspenseyImage)
                      );
                      blockingPromises.push(suspenseyImage);
                    }
                  }
                }
              if (0 < blockingPromises.length)
                return ownerWindow = Promise.race([
                  Promise.all(blockingPromises),
                  new Promise(function(resolve) {
                    return setTimeout(resolve, 500);
                  })
                ]).then(layoutCallback, layoutCallback), (pendingNavigation ? Promise.allSettled([pendingNavigation.finished, ownerWindow]) : ownerWindow).then(afterMutationCallback, afterMutationCallback);
              layoutCallback();
              if (pendingNavigation)
                return pendingNavigation.finished.then(
                  afterMutationCallback,
                  afterMutationCallback
                );
              afterMutationCallback();
            },
            types: transitionTypes
          });
          ownerDocument.__reactViewTransition = transition;
          var viewTransitionAnimations = [];
          transition.ready.then(
            function() {
              for (var animations = ownerDocument.documentElement.getAnimations({
                subtree: true
              }), i = 0; i < animations.length; i++) {
                var animation = animations[i], effect = animation.effect, pseudoElement = effect.pseudoElement;
                if (null != pseudoElement && pseudoElement.startsWith("::view-transition")) {
                  viewTransitionAnimations.push(animation);
                  animation = effect.getKeyframes();
                  for (var height = pseudoElement = void 0, unchangedDimensions = true, j = 0; j < animation.length; j++) {
                    var keyframe = animation[j], w = keyframe.width;
                    if (void 0 === pseudoElement) pseudoElement = w;
                    else if (pseudoElement !== w) {
                      unchangedDimensions = false;
                      break;
                    }
                    w = keyframe.height;
                    if (void 0 === height) height = w;
                    else if (height !== w) {
                      unchangedDimensions = false;
                      break;
                    }
                    delete keyframe.width;
                    delete keyframe.height;
                    "none" === keyframe.transform && delete keyframe.transform;
                  }
                  unchangedDimensions && void 0 !== pseudoElement && void 0 !== height && (effect.setKeyframes(animation), unchangedDimensions = getComputedStyle(
                    effect.target,
                    effect.pseudoElement
                  ), unchangedDimensions.width !== pseudoElement || unchangedDimensions.height !== height) && (unchangedDimensions = animation[0], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, unchangedDimensions = animation[animation.length - 1], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, effect.setKeyframes(animation));
                }
              }
              spawnedWorkCallback();
            },
            function(error) {
              ownerDocument.__reactViewTransition === transition && (ownerDocument.__reactViewTransition = null);
              try {
                if ("object" === typeof error && null !== error)
                  switch (error.name) {
                    case "InvalidStateError":
                      if ("View transition was skipped because document visibility state is hidden." === error.message || "Skipping view transition because document visibility state has become hidden." === error.message || "Skipping view transition because viewport size changed." === error.message || "Transition was aborted because of invalid state" === error.message)
                        error = null;
                  }
                null !== error && errorCallback(error);
              } finally {
                mutationCallback(), layoutCallback(), spawnedWorkCallback();
              }
            }
          );
          transition.finished.finally(function() {
            for (var i = 0; i < viewTransitionAnimations.length; i++)
              viewTransitionAnimations[i].cancel();
            ownerDocument.__reactViewTransition === transition && (ownerDocument.__reactViewTransition = null);
            passiveCallback();
          });
          return transition;
        } catch (x) {
          return mutationCallback(), layoutCallback(), spawnedWorkCallback(), null;
        }
      }
      function ViewTransitionPseudoElement(pseudo, name) {
        this._scope = document.documentElement;
        this._selector = "::view-transition-" + pseudo + "(" + name + ")";
      }
      ViewTransitionPseudoElement.prototype.animate = function(keyframes, options2) {
        options2 = "number" === typeof options2 ? { duration: options2 } : assign({}, options2);
        options2.pseudoElement = this._selector;
        return this._scope.animate(keyframes, options2);
      };
      ViewTransitionPseudoElement.prototype.getAnimations = function() {
        for (var scope = this._scope, selector = this._selector, animations = scope.getAnimations({ subtree: true }), result = [], i = 0; i < animations.length; i++) {
          var effect = animations[i].effect;
          null !== effect && effect.target === scope && effect.pseudoElement === selector && result.push(animations[i]);
        }
        return result;
      };
      ViewTransitionPseudoElement.prototype.getComputedStyle = function() {
        return getComputedStyle(this._scope, this._selector);
      };
      function createViewTransitionInstance(name) {
        return {
          name,
          group: new ViewTransitionPseudoElement("group", name),
          imagePair: new ViewTransitionPseudoElement("image-pair", name),
          old: new ViewTransitionPseudoElement("old", name),
          new: new ViewTransitionPseudoElement("new", name)
        };
      }
      function FragmentInstance(fragmentFiber) {
        this._fragmentFiber = fragmentFiber;
        this._observers = this._eventListeners = null;
      }
      FragmentInstance.prototype.addEventListener = function(type, listener, optionsOrUseCapture) {
        var signal = null, cleanup = null;
        if (null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && (signal = optionsOrUseCapture.signal || null, null !== signal && signal.aborted))
          return;
        null === this._eventListeners && (this._eventListeners = []);
        var listeners = this._eventListeners;
        if (-1 === indexOfEventListener(listeners, type, listener, optionsOrUseCapture)) {
          var fragmentInstance = this, attachedListener = listener;
          null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && true === optionsOrUseCapture.once && (attachedListener = function(event) {
            fragmentInstance.removeEventListener(
              type,
              listener,
              optionsOrUseCapture
            );
            "function" === typeof listener ? listener.call(this, event) : listener.handleEvent(event);
          });
          null !== signal && (cleanup = fragmentInstance.removeEventListener.bind(
            fragmentInstance,
            type,
            listener,
            optionsOrUseCapture
          ), signal.addEventListener("abort", cleanup, { once: true }), cleanup = signal.removeEventListener.bind(signal, "abort", cleanup));
          signal = getAttachOptions(optionsOrUseCapture);
          listeners.push({
            type,
            listener,
            optionsOrUseCapture,
            attachedListener,
            cleanup
          });
          traverseVisibleInstancesAndTextInstances(
            this._fragmentFiber.child,
            false,
            addEventListenerToChild,
            type,
            attachedListener,
            signal
          );
        }
        this._eventListeners = listeners;
      };
      function addEventListenerToChild(child, type, listener, optionsOrUseCapture) {
        getInstanceFromHostFiber(child).addEventListener(
          type,
          listener,
          optionsOrUseCapture
        );
        return false;
      }
      FragmentInstance.prototype.removeEventListener = function(type, listener, optionsOrUseCapture) {
        var listeners = this._eventListeners;
        if (null !== listeners && (listener = indexOfEventListener(
          listeners,
          type,
          listener,
          optionsOrUseCapture
        ), -1 !== listener)) {
          var _listeners$index = listeners[listener];
          optionsOrUseCapture = _listeners$index.attachedListener;
          var cleanup = _listeners$index.cleanup;
          _listeners$index = getAttachOptions(_listeners$index.optionsOrUseCapture);
          traverseVisibleInstancesAndTextInstances(
            this._fragmentFiber.child,
            false,
            removeEventListenerFromChild,
            type,
            optionsOrUseCapture,
            _listeners$index
          );
          listeners.splice(listener, 1);
          null !== cleanup && cleanup();
        }
      };
      function removeEventListenerFromChild(child, type, listener, optionsOrUseCapture) {
        getInstanceFromHostFiber(child).removeEventListener(
          type,
          listener,
          optionsOrUseCapture
        );
        return false;
      }
      function getAttachOptions(opts) {
        return null != opts && "boolean" !== typeof opts && (true === opts.once || opts.signal instanceof AbortSignal) ? { capture: opts.capture, passive: opts.passive } : opts;
      }
      function normalizeListenerOptions(opts) {
        return null == opts ? "c=0" : "boolean" === typeof opts ? "c=" + (opts ? "1" : "0") : "c=" + (opts.capture ? "1" : "0");
      }
      function indexOfEventListener(eventListeners, type, listener, optionsOrUseCapture) {
        if (0 === eventListeners.length) return -1;
        optionsOrUseCapture = normalizeListenerOptions(optionsOrUseCapture);
        for (var i = 0; i < eventListeners.length; i++) {
          var item = eventListeners[i];
          if (item.type === type && item.listener === listener && normalizeListenerOptions(item.optionsOrUseCapture) === optionsOrUseCapture)
            return i;
        }
        return -1;
      }
      FragmentInstance.prototype.dispatchEvent = function(event) {
        var parentHostFiber = getFragmentParentInstanceOrContainerFiber(
          this._fragmentFiber
        );
        if (null === parentHostFiber) return true;
        parentHostFiber = getInstanceFromHostFiber(parentHostFiber);
        var eventListeners = this._eventListeners;
        if (null !== eventListeners && 0 < eventListeners.length || !event.bubbles) {
          var temp = 9 === parentHostFiber.nodeType ? parentHostFiber.createComment("") : document.createTextNode("");
          if (eventListeners)
            for (var i = 0; i < eventListeners.length; i++) {
              var _eventListeners$i = eventListeners[i];
              temp.addEventListener(
                _eventListeners$i.type,
                _eventListeners$i.attachedListener,
                getAttachOptions(_eventListeners$i.optionsOrUseCapture)
              );
            }
          parentHostFiber.appendChild(temp);
          event = temp.dispatchEvent(event);
          if (eventListeners)
            for (i = 0; i < eventListeners.length; i++)
              _eventListeners$i = eventListeners[i], temp.removeEventListener(
                _eventListeners$i.type,
                _eventListeners$i.attachedListener,
                getAttachOptions(_eventListeners$i.optionsOrUseCapture)
              );
          parentHostFiber.removeChild(temp);
          return event;
        }
        return parentHostFiber.dispatchEvent(event);
      };
      FragmentInstance.prototype.focus = function(focusOptions) {
        traverseVisibleInstancesAndTextInstances(
          this._fragmentFiber.child,
          true,
          setFocusOnFiberIfFocusable,
          focusOptions,
          void 0,
          void 0
        );
      };
      function setFocusOnFiberIfFocusable(fiber, focusOptions) {
        if (6 === fiber.tag) return false;
        fiber = getInstanceFromHostFiber(fiber);
        return setFocusIfFocusable(fiber, focusOptions);
      }
      FragmentInstance.prototype.focusLast = function(focusOptions) {
        var children = [];
        traverseVisibleInstancesAndTextInstances(
          this._fragmentFiber.child,
          true,
          collectChildren,
          children,
          void 0,
          void 0
        );
        for (var i = children.length - 1; 0 <= i && !setFocusOnFiberIfFocusable(children[i], focusOptions); i--) ;
      };
      function collectChildren(child, collection) {
        collection.push(child);
        return false;
      }
      FragmentInstance.prototype.blur = function() {
        var parentHostFiber = getFragmentParentInstanceOrContainerFiber(
          this._fragmentFiber
        );
        null !== parentHostFiber && (parentHostFiber = getInstanceFromHostFiber(parentHostFiber), parentHostFiber = getOwnerDocumentFromRootContainer(parentHostFiber).activeElement, null !== parentHostFiber && traverseVisibleInstancesAndTextInstances(
          this._fragmentFiber.child,
          false,
          blurActiveElementWithinFragment,
          parentHostFiber,
          void 0,
          void 0
        ));
      };
      function blurActiveElementWithinFragment(child, activeElement2) {
        if (6 === child.tag) return false;
        child = getInstanceFromHostFiber(child);
        return child === activeElement2 || child.contains(activeElement2) ? (activeElement2.blur(), true) : false;
      }
      FragmentInstance.prototype.observeUsing = function(observer) {
        null === this._observers && (this._observers = /* @__PURE__ */ new Set());
        this._observers.add(observer);
        traverseVisibleInstancesAndTextInstances(
          this._fragmentFiber.child,
          false,
          observeChild,
          observer,
          void 0,
          void 0
        );
      };
      function observeChild(child, observer) {
        if (6 === child.tag) return false;
        child = getInstanceFromHostFiber(child);
        observer.observe(child);
        return false;
      }
      FragmentInstance.prototype.unobserveUsing = function(observer) {
        var observers = this._observers;
        if (null !== observers && observers.has(observer)) {
          observers.delete(observer);
          traverseVisibleInstancesAndTextInstances(
            this._fragmentFiber.child,
            false,
            unobserveChild,
            observer,
            void 0,
            void 0
          );
          for (var i = observers = 0; i < pendingIntersectionUnobserves.length; i++) {
            var pending = pendingIntersectionUnobserves[i];
            pending.fragmentInstance === this && pending.observer === observer ? observer.unobserve(pending.instance) : pendingIntersectionUnobserves[observers++] = pending;
          }
          pendingIntersectionUnobserves.length = observers;
        }
      };
      function unobserveChild(child, observer) {
        if (6 === child.tag) return false;
        child = getInstanceFromHostFiber(child);
        observer.unobserve(child);
        return false;
      }
      var pendingIntersectionUnobserves = [];
      var intersectionUnobserveScheduled = false;
      function schedulePendingIntersectionUnobserve(fragmentInstance, observer, instance) {
        pendingIntersectionUnobserves.push({
          fragmentInstance,
          observer,
          instance
        });
        intersectionUnobserveScheduled || (intersectionUnobserveScheduled = true, requestPostPaintCallback(function() {
          intersectionUnobserveScheduled = false;
          var pending = pendingIntersectionUnobserves;
          pendingIntersectionUnobserves = [];
          for (var i = 0; i < pending.length; i++) {
            var item = pending[i];
            item.observer.unobserve(item.instance);
          }
        }));
      }
      FragmentInstance.prototype.getClientRects = function() {
        var rects = [];
        traverseVisibleInstancesAndTextInstances(
          this._fragmentFiber.child,
          false,
          collectClientRects,
          rects,
          void 0,
          void 0
        );
        return rects;
      };
      function collectClientRects(child, rects) {
        if (6 === child.tag) {
          child = child.stateNode;
          var range = child.ownerDocument.createRange();
          range.selectNodeContents(child);
          rects.push.apply(rects, range.getClientRects());
        } else
          child = getInstanceFromHostFiber(child), rects.push.apply(rects, child.getClientRects());
        return false;
      }
      FragmentInstance.prototype.getRootNode = function(getRootNodeOptions) {
        var parentHostFiber = getFragmentParentInstanceOrContainerFiber(
          this._fragmentFiber
        );
        return null === parentHostFiber ? this : getInstanceFromHostFiber(parentHostFiber).getRootNode(getRootNodeOptions);
      };
      FragmentInstance.prototype.compareDocumentPosition = function(otherNode) {
        var parentHostFiber = getFragmentParentInstanceOrContainerFiber(
          this._fragmentFiber
        );
        if (null === parentHostFiber) return Node.DOCUMENT_POSITION_DISCONNECTED;
        var children = [];
        traverseVisibleInstancesAndTextInstances(
          this._fragmentFiber.child,
          false,
          collectChildren,
          children,
          void 0,
          void 0
        );
        var parentHostInstance = getInstanceFromHostFiber(parentHostFiber);
        if (0 === children.length) {
          children = parentHostInstance;
          if (fiberIsPortaledIntoHost(this._fragmentFiber)) {
            a: {
              for (parentHostFiber = this._fragmentFiber.return; null !== parentHostFiber; ) {
                if (4 === parentHostFiber.tag) {
                  parentHostFiber = parentHostFiber.stateNode.containerInfo;
                  break a;
                }
                if (3 === parentHostFiber.tag || 5 === parentHostFiber.tag || 27 === parentHostFiber.tag)
                  break;
                parentHostFiber = parentHostFiber.return;
              }
              parentHostFiber = null;
            }
            null != parentHostFiber && (children = parentHostFiber);
          }
          parentHostFiber = this._fragmentFiber;
          var result = parentHostInstance = children.compareDocumentPosition(otherNode);
          children === otherNode ? result = Node.DOCUMENT_POSITION_CONTAINS : parentHostInstance & Node.DOCUMENT_POSITION_CONTAINED_BY && (children = getFragmentInstanceOrTextInstanceSiblings(parentHostFiber)[1], null === children ? result = Node.DOCUMENT_POSITION_PRECEDING : (otherNode = getInstanceFromHostFiber(children).compareDocumentPosition(
            otherNode
          ), result = 0 === otherNode || otherNode & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING));
          return result |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
        }
        parentHostFiber = getInstanceFromHostFiber(children[0]);
        result = getInstanceFromHostFiber(children[children.length - 1]);
        var parentHostInstanceFromDOM = fiberIsPortaledIntoHost(this._fragmentFiber) ? parentHostFiber.parentElement : parentHostInstance;
        if (null == parentHostInstanceFromDOM)
          return Node.DOCUMENT_POSITION_DISCONNECTED;
        parentHostInstance = parentHostInstanceFromDOM.compareDocumentPosition(parentHostFiber) & Node.DOCUMENT_POSITION_CONTAINED_BY;
        parentHostInstanceFromDOM = parentHostInstanceFromDOM.compareDocumentPosition(result) & Node.DOCUMENT_POSITION_CONTAINED_BY;
        var firstResult = parentHostFiber.compareDocumentPosition(otherNode), lastResult = result.compareDocumentPosition(otherNode), otherNodeIsWithinFirstOrLastChild = firstResult & Node.DOCUMENT_POSITION_CONTAINED_BY || lastResult & Node.DOCUMENT_POSITION_CONTAINED_BY;
        lastResult = parentHostInstance && parentHostInstanceFromDOM && firstResult & Node.DOCUMENT_POSITION_FOLLOWING && lastResult & Node.DOCUMENT_POSITION_PRECEDING;
        parentHostFiber = parentHostInstance && parentHostFiber === otherNode || parentHostInstanceFromDOM && result === otherNode || otherNodeIsWithinFirstOrLastChild || lastResult ? Node.DOCUMENT_POSITION_CONTAINED_BY : !parentHostInstance && parentHostFiber === otherNode || !parentHostInstanceFromDOM && result === otherNode ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : firstResult;
        return parentHostFiber & Node.DOCUMENT_POSITION_DISCONNECTED || parentHostFiber & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || validateDocumentPositionWithFiberTree(
          parentHostFiber,
          this._fragmentFiber,
          children[0],
          children[children.length - 1],
          otherNode
        ) ? parentHostFiber : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
      };
      function validateDocumentPositionWithFiberTree(documentPosition, fragmentFiber, precedingBoundaryFiber, followingBoundaryFiber, otherNode) {
        var otherFiber = getClosestInstanceFromNode(otherNode);
        if (documentPosition & Node.DOCUMENT_POSITION_CONTAINED_BY) {
          if (precedingBoundaryFiber = !!otherFiber)
            a: {
              for (; null !== otherFiber; ) {
                if (7 === otherFiber.tag && (otherFiber === fragmentFiber || otherFiber.alternate === fragmentFiber)) {
                  precedingBoundaryFiber = true;
                  break a;
                }
                otherFiber = otherFiber.return;
              }
              precedingBoundaryFiber = false;
            }
          return precedingBoundaryFiber;
        }
        if (documentPosition & Node.DOCUMENT_POSITION_CONTAINS) {
          if (null === otherFiber)
            return otherFiber = otherNode.ownerDocument, otherNode === otherFiber || otherNode === otherFiber.documentElement || otherNode === otherFiber.body;
          a: {
            otherFiber = fragmentFiber;
            for (fragmentFiber = getFragmentParentInstanceOrContainerFiber(fragmentFiber); null !== otherFiber; ) {
              if (!(5 !== otherFiber.tag && 3 !== otherFiber.tag && 27 !== otherFiber.tag || otherFiber !== fragmentFiber && otherFiber.alternate !== fragmentFiber)) {
                otherFiber = true;
                break a;
              }
              otherFiber = otherFiber.return;
            }
            otherFiber = false;
          }
          return otherFiber;
        }
        return documentPosition & Node.DOCUMENT_POSITION_PRECEDING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === precedingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(
          precedingBoundaryFiber,
          otherFiber,
          getParentForFragmentAncestors
        ), null === fragmentFiber ? fragmentFiber = false : (traverseVisibleInstancesAndTextInstances(
          fragmentFiber,
          true,
          isFiberPrecedingCheck,
          otherFiber,
          precedingBoundaryFiber
        ), otherFiber = searchTarget, searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : documentPosition & Node.DOCUMENT_POSITION_FOLLOWING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === followingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(
          followingBoundaryFiber,
          otherFiber,
          getParentForFragmentAncestors
        ), null === fragmentFiber ? fragmentFiber = false : (traverseVisibleInstancesAndTextInstances(
          fragmentFiber,
          true,
          isFiberFollowingCheck,
          otherFiber,
          followingBoundaryFiber
        ), otherFiber = searchTarget, searchBoundary = searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : false;
      }
      function scrollTextNodeIntoView(textNode, resolvedAlignToTop) {
        var range = textNode.ownerDocument.createRange();
        range.selectNodeContents(textNode);
        textNode = range.getBoundingClientRect();
        window.scrollTo(
          window.scrollX + textNode.left,
          resolvedAlignToTop ? window.scrollY + textNode.top : window.scrollY + textNode.bottom - window.innerHeight
        );
      }
      FragmentInstance.prototype.scrollIntoView = function(alignToTop) {
        if ("object" === typeof alignToTop) throw Error(formatProdErrorMessage(566));
        var children = [];
        traverseVisibleInstancesAndTextInstances(
          this._fragmentFiber.child,
          false,
          collectChildren,
          children,
          void 0,
          void 0
        );
        var resolvedAlignToTop = false !== alignToTop;
        if (0 === children.length) {
          var hostSiblings = getFragmentInstanceOrTextInstanceSiblings(
            this._fragmentFiber
          );
          hostSiblings = resolvedAlignToTop ? hostSiblings[1] || hostSiblings[0] || getFragmentParentInstanceOrContainerFiber(this._fragmentFiber) : hostSiblings[0] || hostSiblings[1];
          if (null === hostSiblings) return;
          if (6 === hostSiblings.tag) {
            alignToTop = getInstanceFromHostFiber(hostSiblings);
            scrollTextNodeIntoView(alignToTop, resolvedAlignToTop);
            return;
          }
          hostSiblings = getInstanceFromHostFiber(hostSiblings);
          if (9 !== hostSiblings.nodeType) {
            if (11 === hostSiblings.nodeType) {
              resolvedAlignToTop = "host" in hostSiblings ? hostSiblings.host : null;
              null !== resolvedAlignToTop && resolvedAlignToTop.scrollIntoView(alignToTop);
              return;
            }
            hostSiblings.scrollIntoView(alignToTop);
          }
        }
        for (hostSiblings = resolvedAlignToTop ? children.length - 1 : 0; hostSiblings !== (resolvedAlignToTop ? -1 : children.length); ) {
          var child = children[hostSiblings];
          6 === child.tag ? (child = getInstanceFromHostFiber(child), scrollTextNodeIntoView(child, resolvedAlignToTop)) : getInstanceFromHostFiber(child).scrollIntoView(alignToTop);
          hostSiblings += resolvedAlignToTop ? -1 : 1;
        }
      };
      function addFragmentHandleToFiber(child, fragmentInstance) {
        child = getInstanceFromHostFiber(child);
        addFragmentHandleToInstance(child, fragmentInstance);
        return false;
      }
      function addFragmentHandleToInstance(instance, fragmentInstance) {
        null == instance.reactFragments && (instance.reactFragments = /* @__PURE__ */ new Set());
        instance.reactFragments.add(fragmentInstance);
      }
      function commitNewChildToFragmentInstance(childInstance, fragmentInstance) {
        var eventListeners = fragmentInstance._eventListeners;
        if (null !== eventListeners)
          for (var i$jscomp$0 = 0; i$jscomp$0 < eventListeners.length; i$jscomp$0++) {
            var _eventListeners$i3 = eventListeners[i$jscomp$0];
            childInstance.addEventListener(
              _eventListeners$i3.type,
              _eventListeners$i3.attachedListener,
              getAttachOptions(_eventListeners$i3.optionsOrUseCapture)
            );
          }
        3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
          for (var writeIdx = 0, i = 0; i < pendingIntersectionUnobserves.length; i++) {
            var pending = pendingIntersectionUnobserves[i];
            if (pending.fragmentInstance !== fragmentInstance || pending.observer !== observer || pending.instance !== childInstance)
              pendingIntersectionUnobserves[writeIdx++] = pending;
          }
          pendingIntersectionUnobserves.length = writeIdx;
          observer.observe(childInstance);
        }), addFragmentHandleToInstance(childInstance, fragmentInstance));
      }
      function deleteChildFromFragmentInstance(childInstance, fragmentInstance) {
        var eventListeners = fragmentInstance._eventListeners;
        if (null !== eventListeners)
          for (var i = 0; i < eventListeners.length; i++) {
            var _eventListeners$i4 = eventListeners[i];
            childInstance.removeEventListener(
              _eventListeners$i4.type,
              _eventListeners$i4.attachedListener,
              getAttachOptions(_eventListeners$i4.optionsOrUseCapture)
            );
          }
        3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
          "string" === typeof observer.rootMargin ? schedulePendingIntersectionUnobserve(
            fragmentInstance,
            observer,
            childInstance
          ) : observer.unobserve(childInstance);
        }), null != childInstance.reactFragments && childInstance.reactFragments.delete(fragmentInstance));
      }
      function clearContainerSparingly(container) {
        var nextNode = container.firstChild;
        nextNode && 10 === nextNode.nodeType && (nextNode = nextNode.nextSibling);
        for (; nextNode; ) {
          var node = nextNode;
          nextNode = nextNode.nextSibling;
          switch (node.nodeName) {
            case "HTML":
            case "HEAD":
            case "BODY":
              clearContainerSparingly(node);
              detachDeletedInstance(node);
              continue;
            case "SCRIPT":
            case "STYLE":
              continue;
            case "LINK":
              if ("stylesheet" === node.rel.toLowerCase()) continue;
          }
          container.removeChild(node);
        }
      }
      function canHydrateInstance(instance, type, props, inRootOrSingleton) {
        for (; 1 === instance.nodeType; ) {
          var anyProps = props;
          if (instance.nodeName.toLowerCase() !== type.toLowerCase()) {
            if (!inRootOrSingleton && ("INPUT" !== instance.nodeName || "hidden" !== instance.type))
              break;
          } else if (!inRootOrSingleton)
            if ("input" === type && "hidden" === instance.type) {
              var name = null == anyProps.name ? null : "" + anyProps.name;
              if ("hidden" === anyProps.type && instance.getAttribute("name") === name)
                return instance;
            } else return instance;
          else if (!instance[internalHoistableMarker])
            switch (type) {
              case "meta":
                if (!instance.hasAttribute("itemprop")) break;
                return instance;
              case "link":
                name = instance.getAttribute("rel");
                if ("stylesheet" === name && instance.hasAttribute("data-precedence"))
                  break;
                else if (name !== anyProps.rel || instance.getAttribute("href") !== (null == anyProps.href || "" === anyProps.href ? null : anyProps.href) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin) || instance.getAttribute("title") !== (null == anyProps.title ? null : anyProps.title))
                  break;
                return instance;
              case "style":
                if (instance.hasAttribute("data-precedence")) break;
                return instance;
              case "script":
                name = instance.getAttribute("src");
                if ((name !== (null == anyProps.src ? null : anyProps.src) || instance.getAttribute("type") !== (null == anyProps.type ? null : anyProps.type) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin)) && name && instance.hasAttribute("async") && !instance.hasAttribute("itemprop"))
                  break;
                return instance;
              default:
                return instance;
            }
          instance = getNextHydratable(instance.nextSibling);
          if (null === instance) break;
        }
        return null;
      }
      function canHydrateTextInstance(instance, text, inRootOrSingleton) {
        if ("" === text) return null;
        for (; 3 !== instance.nodeType; ) {
          if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton)
            return null;
          instance = getNextHydratable(instance.nextSibling);
          if (null === instance) return null;
        }
        return instance;
      }
      function canHydrateHydrationBoundary(instance, inRootOrSingleton) {
        for (; 8 !== instance.nodeType; ) {
          if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton)
            return null;
          instance = getNextHydratable(instance.nextSibling);
          if (null === instance) return null;
        }
        return instance;
      }
      function isSuspenseInstancePending(instance) {
        return "$?" === instance.data || "$~" === instance.data;
      }
      function isSuspenseInstanceFallback(instance) {
        return "$!" === instance.data || "$?" === instance.data && "loading" !== instance.ownerDocument.readyState;
      }
      function registerSuspenseInstanceRetry(instance, callback) {
        var ownerDocument = instance.ownerDocument;
        if ("$~" === instance.data) instance._reactRetry = callback;
        else if ("$?" !== instance.data || "loading" !== ownerDocument.readyState)
          callback();
        else {
          var listener = function() {
            callback();
            ownerDocument.removeEventListener("DOMContentLoaded", listener);
          };
          ownerDocument.addEventListener("DOMContentLoaded", listener);
          instance._reactRetry = listener;
        }
      }
      function getNextHydratable(node) {
        for (; null != node; node = node.nextSibling) {
          var nodeType = node.nodeType;
          if (1 === nodeType || 3 === nodeType) break;
          if (8 === nodeType) {
            nodeType = node.data;
            if ("$" === nodeType || "$!" === nodeType || "$?" === nodeType || "$~" === nodeType || "&" === nodeType || "F!" === nodeType || "F" === nodeType)
              break;
            if ("/$" === nodeType || "/&" === nodeType) return null;
          }
        }
        return node;
      }
      var previousHydratableOnEnteringScopedSingleton = null;
      function getNextHydratableInstanceAfterHydrationBoundary(hydrationInstance) {
        hydrationInstance = hydrationInstance.nextSibling;
        for (var depth = 0; hydrationInstance; ) {
          if (8 === hydrationInstance.nodeType) {
            var data = hydrationInstance.data;
            if ("/$" === data || "/&" === data) {
              if (0 === depth)
                return getNextHydratable(hydrationInstance.nextSibling);
              depth--;
            } else
              "$" !== data && "$!" !== data && "$?" !== data && "$~" !== data && "&" !== data || depth++;
          }
          hydrationInstance = hydrationInstance.nextSibling;
        }
        return null;
      }
      function getParentHydrationBoundary(targetInstance) {
        targetInstance = targetInstance.previousSibling;
        for (var depth = 0; targetInstance; ) {
          if (8 === targetInstance.nodeType) {
            var data = targetInstance.data;
            if ("$" === data || "$!" === data || "$?" === data || "$~" === data || "&" === data) {
              if (0 === depth) return targetInstance;
              depth--;
            } else "/$" !== data && "/&" !== data || depth++;
          }
          targetInstance = targetInstance.previousSibling;
        }
        return null;
      }
      function setFocusIfFocusable(node, focusOptions) {
        function handleFocus() {
          didFocus = true;
        }
        if (node.ownerDocument.activeElement === node) return true;
        var didFocus = false;
        try {
          node.ownerDocument.addEventListener("focus", handleFocus, true), (node.focus || HTMLElement.prototype.focus).call(node, focusOptions);
        } finally {
          node.ownerDocument.removeEventListener("focus", handleFocus, true);
        }
        return didFocus;
      }
      function requestPostPaintCallback(callback) {
        localRequestAnimationFrame(function() {
          localRequestAnimationFrame(function(time) {
            return callback(time);
          });
        });
      }
      function resolveSingletonInstance(type, props, rootContainerInstance) {
        props = getOwnerDocumentFromRootContainer(rootContainerInstance);
        switch (type) {
          case "html":
            type = props.documentElement;
            if (!type) throw Error(formatProdErrorMessage(452));
            return type;
          case "head":
            type = props.head;
            if (!type) throw Error(formatProdErrorMessage(453));
            return type;
          case "body":
            type = props.body;
            if (!type) throw Error(formatProdErrorMessage(454));
            return type;
          default:
            throw Error(formatProdErrorMessage(451));
        }
      }
      function releaseSingletonInstance(instance, type, props) {
        for (var propKey in props) {
          var propValue = props[propKey];
          props.hasOwnProperty(propKey) && null != propValue && setProp(instance, type, propKey, null, emptyProps, propValue);
        }
        null != props.dangerouslySetInnerHTML && (instance.textContent = "");
        instance.onclick === noop$1 && (instance.onclick = null);
        detachDeletedInstance(instance);
      }
      function clearSingletonPreambleContribution(instance) {
        for (var attributes = instance.attributes; attributes.length; )
          instance.removeAttributeNode(attributes[0]);
        detachDeletedInstance(instance);
      }
      var preloadPropsMap = /* @__PURE__ */ new Map();
      var preconnectsSet = /* @__PURE__ */ new Set();
      function getHoistableRoot(container) {
        if ("function" === typeof container.getRootNode) {
          var rootNode = container.getRootNode();
          if (9 === rootNode.nodeType || 11 === rootNode.nodeType) return rootNode;
        }
        return 9 === container.nodeType ? container : container.ownerDocument;
      }
      var previousDispatcher = ReactDOMSharedInternals.d;
      ReactDOMSharedInternals.d = {
        f: flushSyncWork,
        r: requestFormReset,
        D: prefetchDNS,
        C: preconnect,
        L: preload,
        m: preloadModule,
        X: preinitScript,
        S: preinitStyle,
        M: preinitModuleScript
      };
      function flushSyncWork() {
        var previousWasRendering = previousDispatcher.f(), wasRendering = flushSyncWork$1();
        return previousWasRendering || wasRendering;
      }
      function requestFormReset(form) {
        var formInst = getInstanceFromNode(form);
        null !== formInst && 5 === formInst.tag && "form" === formInst.type ? requestFormReset$1(formInst) : previousDispatcher.r(form);
      }
      var globalDocument = "undefined" === typeof document ? null : document;
      function preconnectAs(rel, href, crossOrigin) {
        var ownerDocument = globalDocument;
        if (ownerDocument && "string" === typeof href && href) {
          var limitedEscapedHref = escapeSelectorAttributeValueInsideDoubleQuotes(href);
          limitedEscapedHref = 'link[rel="' + rel + '"][href="' + limitedEscapedHref + '"]';
          "string" === typeof crossOrigin && (limitedEscapedHref += '[crossorigin="' + crossOrigin + '"]');
          preconnectsSet.has(limitedEscapedHref) || (preconnectsSet.add(limitedEscapedHref), rel = { rel, crossOrigin, href }, null === ownerDocument.querySelector(limitedEscapedHref) && (href = ownerDocument.createElement("link"), setInitialProperties(href, "link", rel), markNodeAsHoistable(href), ownerDocument.head.appendChild(href)));
        }
      }
      function prefetchDNS(href) {
        previousDispatcher.D(href);
        preconnectAs("dns-prefetch", href, null);
      }
      function preconnect(href, crossOrigin) {
        previousDispatcher.C(href, crossOrigin);
        preconnectAs("preconnect", href, crossOrigin);
      }
      function preload(href, as, options2) {
        previousDispatcher.L(href, as, options2);
        var ownerDocument = globalDocument;
        if (ownerDocument && href && as) {
          var preloadSelector = 'link[rel="preload"][as="' + escapeSelectorAttributeValueInsideDoubleQuotes(as) + '"]';
          "image" === as ? options2 && options2.imageSrcSet ? (preloadSelector += '[imagesrcset="' + escapeSelectorAttributeValueInsideDoubleQuotes(
            options2.imageSrcSet
          ) + '"]', "string" === typeof options2.imageSizes && (preloadSelector += '[imagesizes="' + escapeSelectorAttributeValueInsideDoubleQuotes(
            options2.imageSizes
          ) + '"]')) : preloadSelector += '[href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"]' : preloadSelector += '[href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"]';
          var key = preloadSelector;
          switch (as) {
            case "style":
              key = getStyleKey(href);
              break;
            case "script":
              key = getScriptKey(href);
          }
          if (!(preloadPropsMap.has(key) || (href = assign(
            {
              rel: "preload",
              href: "image" === as && options2 && options2.imageSrcSet ? void 0 : href,
              as
            },
            options2
          ), preloadPropsMap.set(key, href), null !== ownerDocument.querySelector(preloadSelector) || "style" === as && ownerDocument.querySelector(getStylesheetSelectorFromKey(key)) || "script" === as && ownerDocument.querySelector(getScriptSelectorFromKey(key))))) {
            var instance = ownerDocument.createElement("link");
            setInitialProperties(instance, "link", href);
            "style" === as && (instance[internalLoadPendingKey] = true, instance.onload = instance.onerror = function() {
              clearPendingLoadOnNode(instance);
            });
            markNodeAsHoistable(instance);
            ownerDocument.head.appendChild(instance);
          }
        }
      }
      function preloadModule(href, options2) {
        previousDispatcher.m(href, options2);
        var ownerDocument = globalDocument;
        if (ownerDocument && href) {
          var as = options2 && "string" === typeof options2.as ? options2.as : "script", preloadSelector = 'link[rel="modulepreload"][as="' + escapeSelectorAttributeValueInsideDoubleQuotes(as) + '"][href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"]', key = preloadSelector;
          switch (as) {
            case "audioworklet":
            case "paintworklet":
            case "serviceworker":
            case "sharedworker":
            case "worker":
            case "script":
              key = getScriptKey(href);
          }
          if (!preloadPropsMap.has(key) && (href = assign({ rel: "modulepreload", href }, options2), preloadPropsMap.set(key, href), null === ownerDocument.querySelector(preloadSelector))) {
            switch (as) {
              case "audioworklet":
              case "paintworklet":
              case "serviceworker":
              case "sharedworker":
              case "worker":
              case "script":
                if (ownerDocument.querySelector(getScriptSelectorFromKey(key)))
                  return;
            }
            as = ownerDocument.createElement("link");
            setInitialProperties(as, "link", href);
            markNodeAsHoistable(as);
            ownerDocument.head.appendChild(as);
          }
        }
      }
      function preinitStyle(href, precedence, options2) {
        previousDispatcher.S(href, precedence, options2);
        var ownerDocument = globalDocument;
        if (ownerDocument && href) {
          var styles = getResourcesFromRoot(ownerDocument).hoistableStyles, key = getStyleKey(href);
          precedence = precedence || "default";
          var resource = styles.get(key);
          if (!resource) {
            var state = { loading: 0, preload: null };
            if (resource = ownerDocument.querySelector(
              getStylesheetSelectorFromKey(key)
            ))
              state.loading = 5;
            else {
              href = assign(
                { rel: "stylesheet", href, "data-precedence": precedence },
                options2
              );
              (options2 = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(href, options2);
              var link = resource = ownerDocument.createElement("link");
              markNodeAsHoistable(link);
              setInitialProperties(link, "link", href);
              link._p = new Promise(function(resolve, reject) {
                link.onload = resolve;
                link.onerror = reject;
              });
              link.addEventListener("load", function() {
                state.loading |= 1;
              });
              link.addEventListener("error", function() {
                state.loading |= 2;
              });
              state.loading |= 4;
              insertStylesheet(resource, precedence, ownerDocument);
            }
            resource = {
              type: "stylesheet",
              instance: resource,
              count: 1,
              state
            };
            styles.set(key, resource);
          }
        }
      }
      function preinitScript(src, options2) {
        previousDispatcher.X(src, options2);
        var ownerDocument = globalDocument;
        if (ownerDocument && src) {
          var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
          resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({ src, async: true }, options2), (options2 = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options2), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
            type: "script",
            instance: resource,
            count: 1,
            state: null
          }, scripts.set(key, resource));
        }
      }
      function preinitModuleScript(src, options2) {
        previousDispatcher.M(src, options2);
        var ownerDocument = globalDocument;
        if (ownerDocument && src) {
          var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
          resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({ src, async: true, type: "module" }, options2), (options2 = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options2), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
            type: "script",
            instance: resource,
            count: 1,
            state: null
          }, scripts.set(key, resource));
        }
      }
      function getResource(type, currentProps, pendingProps, currentResource) {
        var JSCompiler_inline_result = (JSCompiler_inline_result = rootInstanceStackCursor.current) ? getHoistableRoot(JSCompiler_inline_result) : null;
        if (!JSCompiler_inline_result) throw Error(formatProdErrorMessage(446));
        switch (type) {
          case "meta":
          case "title":
            return null;
          case "style":
            return "string" === typeof pendingProps.precedence && "string" === typeof pendingProps.href ? (pendingProps = getStyleKey(pendingProps.href), currentProps = getResourcesFromRoot(
              JSCompiler_inline_result
            ).hoistableStyles, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
              type: "style",
              instance: null,
              count: 0,
              state: null
            }, currentProps.set(pendingProps, currentResource)), currentResource) : { type: "void", instance: null, count: 0, state: null };
          case "link":
            if ("stylesheet" === pendingProps.rel && "string" === typeof pendingProps.href && "string" === typeof pendingProps.precedence) {
              type = getStyleKey(pendingProps.href);
              var styles$268 = getResourcesFromRoot(
                JSCompiler_inline_result
              ).hoistableStyles, resource$269 = styles$268.get(type);
              resource$269 || (JSCompiler_inline_result = JSCompiler_inline_result.ownerDocument || JSCompiler_inline_result, resource$269 = {
                type: "stylesheet",
                instance: null,
                count: 0,
                state: { loading: 0, preload: null }
              }, styles$268.set(type, resource$269), (styles$268 = JSCompiler_inline_result.querySelector(
                getStylesheetSelectorFromKey(type)
              )) ? styles$268._p || (resource$269.instance = styles$268, resource$269.state.loading = 5) : (styles$268 = preloadPropsMap.get(type), styles$268 || (styles$268 = {
                rel: "preload",
                as: "style",
                href: pendingProps.href,
                crossOrigin: pendingProps.crossOrigin,
                integrity: pendingProps.integrity,
                media: pendingProps.media,
                hrefLang: pendingProps.hrefLang,
                referrerPolicy: pendingProps.referrerPolicy
              }, preloadPropsMap.set(type, styles$268)), preloadStylesheet(
                JSCompiler_inline_result,
                type,
                styles$268,
                resource$269.state
              )));
              if (currentProps && null === currentResource)
                throw Error(formatProdErrorMessage(528, ""));
              return resource$269;
            }
            if (currentProps && null !== currentResource)
              throw Error(formatProdErrorMessage(529, ""));
            return null;
          case "script":
            return currentProps = pendingProps.async, pendingProps = pendingProps.src, "string" === typeof pendingProps && currentProps && "function" !== typeof currentProps && "symbol" !== typeof currentProps ? (pendingProps = getScriptKey(pendingProps), currentProps = getResourcesFromRoot(
              JSCompiler_inline_result
            ).hoistableScripts, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
              type: "script",
              instance: null,
              count: 0,
              state: null
            }, currentProps.set(pendingProps, currentResource)), currentResource) : { type: "void", instance: null, count: 0, state: null };
          default:
            throw Error(formatProdErrorMessage(444, type));
        }
      }
      function getStyleKey(href) {
        return 'href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"';
      }
      function getStylesheetSelectorFromKey(key) {
        return 'link[rel="stylesheet"][' + key + "]";
      }
      function stylesheetPropsFromRawProps(rawProps) {
        return assign({}, rawProps, {
          "data-precedence": rawProps.precedence,
          precedence: null
        });
      }
      function preloadStylesheet(ownerDocument, key, preloadProps, state) {
        if (key = ownerDocument.querySelector(
          'link[rel="preload"][as="style"][' + key + "]"
        )) {
          if (true !== key[internalLoadPendingKey]) {
            state.loading = 1;
            return;
          }
        } else
          key = ownerDocument.createElement("link"), key[internalLoadPendingKey] = true, key.onload = key.onerror = clearPendingLoadOnNode.bind(null, key), setInitialProperties(key, "link", preloadProps), markNodeAsHoistable(key), ownerDocument.head.appendChild(key);
        state.preload = key;
        key.addEventListener("load", function() {
          return state.loading |= 1;
        });
        key.addEventListener("error", function() {
          return state.loading |= 2;
        });
      }
      function getScriptKey(src) {
        return '[src="' + escapeSelectorAttributeValueInsideDoubleQuotes(src) + '"]';
      }
      function getScriptSelectorFromKey(key) {
        return "script[async]" + key;
      }
      function acquireResource(hoistableRoot, resource, props) {
        resource.count++;
        if (null === resource.instance)
          switch (resource.type) {
            case "style":
              var instance = hoistableRoot.querySelector(
                'style[data-href~="' + escapeSelectorAttributeValueInsideDoubleQuotes(props.href) + '"]'
              );
              if (instance)
                return resource.instance = instance, markNodeAsHoistable(instance), instance;
              var styleProps = assign({}, props, {
                "data-href": props.href,
                "data-precedence": props.precedence,
                href: null,
                precedence: null
              });
              instance = (hoistableRoot.ownerDocument || hoistableRoot).createElement(
                "style"
              );
              markNodeAsHoistable(instance);
              setInitialProperties(instance, "style", styleProps);
              insertStylesheet(instance, props.precedence, hoistableRoot);
              return resource.instance = instance;
            case "stylesheet":
              styleProps = getStyleKey(props.href);
              var instance$274 = hoistableRoot.querySelector(
                getStylesheetSelectorFromKey(styleProps)
              );
              if (instance$274)
                return resource.state.loading |= 4, resource.instance = instance$274, markNodeAsHoistable(instance$274), instance$274;
              instance = stylesheetPropsFromRawProps(props);
              (styleProps = preloadPropsMap.get(styleProps)) && adoptPreloadPropsForStylesheet(instance, styleProps);
              instance$274 = (hoistableRoot.ownerDocument || hoistableRoot).createElement("link");
              markNodeAsHoistable(instance$274);
              var linkInstance = instance$274;
              linkInstance._p = new Promise(function(resolve, reject) {
                linkInstance.onload = resolve;
                linkInstance.onerror = reject;
              });
              setInitialProperties(instance$274, "link", instance);
              resource.state.loading |= 4;
              insertStylesheet(instance$274, props.precedence, hoistableRoot);
              return resource.instance = instance$274;
            case "script":
              instance$274 = getScriptKey(props.src);
              if (styleProps = hoistableRoot.querySelector(
                getScriptSelectorFromKey(instance$274)
              ))
                return resource.instance = styleProps, markNodeAsHoistable(styleProps), styleProps;
              instance = props;
              if (styleProps = preloadPropsMap.get(instance$274))
                instance = assign({}, props), adoptPreloadPropsForScript(instance, styleProps);
              hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
              styleProps = hoistableRoot.createElement("script");
              markNodeAsHoistable(styleProps);
              setInitialProperties(styleProps, "link", instance);
              hoistableRoot.head.appendChild(styleProps);
              return resource.instance = styleProps;
            case "void":
              return null;
            default:
              throw Error(formatProdErrorMessage(443, resource.type));
          }
        else
          "stylesheet" === resource.type && 0 === (resource.state.loading & 4) && (instance = resource.instance, resource.state.loading |= 4, insertStylesheet(instance, props.precedence, hoistableRoot));
        return resource.instance;
      }
      function insertStylesheet(instance, precedence, root2) {
        for (var nodes = root2.querySelectorAll(
          'link[rel="stylesheet"][data-precedence],style[data-precedence]'
        ), last = nodes.length ? nodes[nodes.length - 1] : null, prior = last, i = 0; i < nodes.length; i++) {
          var node = nodes[i];
          if (node.dataset.precedence === precedence) prior = node;
          else if (prior !== last) break;
        }
        prior ? prior.parentNode.insertBefore(instance, prior.nextSibling) : (precedence = 9 === root2.nodeType ? root2.head : root2, precedence.insertBefore(instance, precedence.firstChild));
      }
      function adoptPreloadPropsForStylesheet(stylesheetProps, preloadProps) {
        null == stylesheetProps.crossOrigin && (stylesheetProps.crossOrigin = preloadProps.crossOrigin);
        null == stylesheetProps.referrerPolicy && (stylesheetProps.referrerPolicy = preloadProps.referrerPolicy);
        null == stylesheetProps.title && (stylesheetProps.title = preloadProps.title);
      }
      function adoptPreloadPropsForScript(scriptProps, preloadProps) {
        null == scriptProps.crossOrigin && (scriptProps.crossOrigin = preloadProps.crossOrigin);
        null == scriptProps.referrerPolicy && (scriptProps.referrerPolicy = preloadProps.referrerPolicy);
        null == scriptProps.integrity && (scriptProps.integrity = preloadProps.integrity);
      }
      var tagCaches = null;
      function getHydratableHoistableCache(type, keyAttribute, ownerDocument) {
        if (null === tagCaches) {
          var cache = /* @__PURE__ */ new Map();
          var caches = tagCaches = /* @__PURE__ */ new Map();
          caches.set(ownerDocument, cache);
        } else
          caches = tagCaches, cache = caches.get(ownerDocument), cache || (cache = /* @__PURE__ */ new Map(), caches.set(ownerDocument, cache));
        if (cache.has(type)) return cache;
        cache.set(type, null);
        ownerDocument = ownerDocument.getElementsByTagName(type);
        for (caches = 0; caches < ownerDocument.length; caches++) {
          var node = ownerDocument[caches];
          if (!(node[internalHoistableMarker] || node[internalInstanceKey] || "link" === type && "stylesheet" === node.getAttribute("rel")) && "http://www.w3.org/2000/svg" !== node.namespaceURI) {
            var nodeKey = node.getAttribute(keyAttribute) || "";
            nodeKey = type + nodeKey;
            var existing = cache.get(nodeKey);
            existing ? existing.push(node) : cache.set(nodeKey, [node]);
          }
        }
        return cache;
      }
      function mountHoistable(hoistableRoot, type, instance) {
        hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
        hoistableRoot.head.insertBefore(
          instance,
          "title" === type ? hoistableRoot.querySelector("head > title") : null
        );
      }
      function isHostHoistableType(type, props, hostContext) {
        if (1 === hostContext || null != props.itemProp) return false;
        switch (type) {
          case "meta":
          case "title":
            return true;
          case "style":
            if ("string" !== typeof props.precedence || "string" !== typeof props.href || "" === props.href)
              break;
            return true;
          case "link":
            if ("string" !== typeof props.rel || "string" !== typeof props.href || "" === props.href || props.onLoad || props.onError)
              break;
            switch (props.rel) {
              case "stylesheet":
                return type = props.disabled, "string" === typeof props.precedence && null == type;
              default:
                return true;
            }
          case "script":
            if (props.async && "function" !== typeof props.async && "symbol" !== typeof props.async && !props.onLoad && !props.onError && props.src && "string" === typeof props.src)
              return true;
        }
        return false;
      }
      function maySuspendCommit(type, props) {
        return "img" === type && null != props.src && "" !== props.src && null == props.onLoad && "lazy" !== props.loading;
      }
      function preloadResource(resource) {
        return "stylesheet" === resource.type && 0 === (resource.state.loading & 3) ? false : true;
      }
      function estimateImageBytes(instance) {
        return (instance.width || 100) * (instance.height || 100) * ("number" === typeof devicePixelRatio ? devicePixelRatio : 1) * 0.25;
      }
      function suspendInstance(state, instance) {
        "function" === typeof instance.decode && (state.imgCount++, instance.complete || (state.imgBytes += estimateImageBytes(instance), state.suspenseyImages.push(instance)), state = onUnsuspendImg.bind(state), instance.decode().then(state, state));
      }
      function suspendResource(state, hoistableRoot, resource, props) {
        if ("stylesheet" === resource.type && ("string" !== typeof props.media || false !== matchMedia(props.media).matches) && 0 === (resource.state.loading & 4)) {
          if (null === resource.instance) {
            var key = getStyleKey(props.href), instance = hoistableRoot.querySelector(
              getStylesheetSelectorFromKey(key)
            );
            if (instance) {
              hoistableRoot = instance._p;
              null !== hoistableRoot && "object" === typeof hoistableRoot && "function" === typeof hoistableRoot.then && (state.count++, state = onUnsuspend.bind(state), hoistableRoot.then(state, state));
              resource.state.loading |= 4;
              resource.instance = instance;
              markNodeAsHoistable(instance);
              return;
            }
            instance = hoistableRoot.ownerDocument || hoistableRoot;
            props = stylesheetPropsFromRawProps(props);
            (key = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(props, key);
            instance = instance.createElement("link");
            markNodeAsHoistable(instance);
            var linkInstance = instance;
            linkInstance._p = new Promise(function(resolve, reject) {
              linkInstance.onload = resolve;
              linkInstance.onerror = reject;
            });
            setInitialProperties(instance, "link", props);
            resource.instance = instance;
          }
          null === state.stylesheets && (state.stylesheets = /* @__PURE__ */ new Map());
          state.stylesheets.set(resource, hoistableRoot);
          (hoistableRoot = resource.state.preload) && 0 === (resource.state.loading & 3) && (state.count++, resource = onUnsuspend.bind(state), hoistableRoot.addEventListener("load", resource), hoistableRoot.addEventListener("error", resource));
        }
      }
      var estimatedBytesWithinLimit = 0;
      function waitForCommitToBeReady(state, timeoutOffset) {
        state.stylesheets && 0 === state.count && insertSuspendedStylesheets(state, state.stylesheets);
        return 0 < state.count || 0 < state.imgCount ? function(commit) {
          var stylesheetTimer = setTimeout(function() {
            state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets);
            if (state.unsuspend) {
              var unsuspend = state.unsuspend;
              state.unsuspend = null;
              unsuspend();
            }
          }, 6e4 + timeoutOffset);
          0 < state.imgBytes && 0 === estimatedBytesWithinLimit && (estimatedBytesWithinLimit = 62500 * estimateBandwidth());
          var imgTimer = setTimeout(
            function() {
              state.waitingForImages = false;
              if (0 === state.count && (state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets), state.unsuspend)) {
                var unsuspend = state.unsuspend;
                state.unsuspend = null;
                unsuspend();
              }
            },
            (state.imgBytes > estimatedBytesWithinLimit ? 50 : 800) + timeoutOffset
          );
          state.unsuspend = commit;
          return function() {
            state.unsuspend = null;
            clearTimeout(stylesheetTimer);
            clearTimeout(imgTimer);
          };
        } : null;
      }
      function checkIfFullyUnsuspended(state) {
        if (0 === state.count && (0 === state.imgCount || !state.waitingForImages)) {
          if (state.stylesheets) insertSuspendedStylesheets(state, state.stylesheets);
          else if (state.unsuspend) {
            var unsuspend = state.unsuspend;
            state.unsuspend = null;
            unsuspend();
          }
        }
      }
      function onUnsuspend() {
        this.count--;
        checkIfFullyUnsuspended(this);
      }
      function onUnsuspendImg() {
        this.imgCount--;
        checkIfFullyUnsuspended(this);
      }
      var precedencesByRoot = null;
      function insertSuspendedStylesheets(state, resources) {
        state.stylesheets = null;
        null !== state.unsuspend && (state.count++, precedencesByRoot = /* @__PURE__ */ new Map(), resources.forEach(insertStylesheetIntoRoot, state), precedencesByRoot = null, onUnsuspend.call(state));
      }
      function insertStylesheetIntoRoot(root2, resource) {
        if (!(resource.state.loading & 4)) {
          var precedences = precedencesByRoot.get(root2);
          if (precedences) var last = precedences.get(null);
          else {
            precedences = /* @__PURE__ */ new Map();
            precedencesByRoot.set(root2, precedences);
            for (var nodes = root2.querySelectorAll(
              "link[data-precedence],style[data-precedence]"
            ), i = 0; i < nodes.length; i++) {
              var node = nodes[i];
              if ("LINK" === node.nodeName || "not all" !== node.getAttribute("media"))
                precedences.set(node.dataset.precedence, node), last = node;
            }
            last && precedences.set(null, last);
          }
          nodes = resource.instance;
          node = nodes.getAttribute("data-precedence");
          i = precedences.get(node) || last;
          i === last && precedences.set(null, nodes);
          precedences.set(node, nodes);
          this.count++;
          last = onUnsuspend.bind(this);
          nodes.addEventListener("load", last);
          nodes.addEventListener("error", last);
          i ? i.parentNode.insertBefore(nodes, i.nextSibling) : (root2 = 9 === root2.nodeType ? root2.head : root2, root2.insertBefore(nodes, root2.firstChild));
          resource.state.loading |= 4;
        }
      }
      var HostTransitionContext = {
        $$typeof: REACT_CONTEXT_TYPE,
        Provider: null,
        Consumer: null,
        _currentValue: sharedNotPendingObject,
        _currentValue2: sharedNotPendingObject,
        _threadCount: 0
      };
      function FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState) {
        this.tag = 1;
        this.containerInfo = containerInfo;
        this.pingCache = this.current = this.pendingChildren = null;
        this.timeoutHandle = -1;
        this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null;
        this.callbackPriority = 0;
        this.expirationTimes = createLaneMap(-1);
        this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0;
        this.entanglements = createLaneMap(0);
        this.hiddenUpdates = createLaneMap(null);
        this.identifierPrefix = identifierPrefix;
        this.onUncaughtError = onUncaughtError;
        this.onCaughtError = onCaughtError;
        this.onRecoverableError = onRecoverableError;
        this.pooledCache = null;
        this.pooledCacheLanes = 0;
        this.formState = formState;
        this.transitionTypes = null;
        this.incompleteTransitions = /* @__PURE__ */ new Map();
      }
      function createFiberRoot(containerInfo, tag, hydrate, initialChildren, hydrationCallbacks, isStrictMode, identifierPrefix, formState, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator) {
        containerInfo = new FiberRootNode(
          containerInfo,
          tag,
          hydrate,
          identifierPrefix,
          onUncaughtError,
          onCaughtError,
          onRecoverableError,
          onDefaultTransitionIndicator,
          formState
        );
        tag = 1;
        true === isStrictMode && (tag |= 24);
        isStrictMode = createFiberImplClass(3, null, null, tag);
        containerInfo.current = isStrictMode;
        isStrictMode.stateNode = containerInfo;
        tag = createCache();
        tag.refCount++;
        containerInfo.pooledCache = tag;
        tag.refCount++;
        isStrictMode.memoizedState = {
          element: initialChildren,
          isDehydrated: hydrate,
          cache: tag
        };
        initializeUpdateQueue(isStrictMode);
        return containerInfo;
      }
      function getContextForSubtree(parentComponent) {
        if (!parentComponent) return emptyContextObject;
        parentComponent = emptyContextObject;
        return parentComponent;
      }
      function updateContainerImpl(rootFiber, lane, element, container, parentComponent, callback) {
        parentComponent = getContextForSubtree(parentComponent);
        null === container.context ? container.context = parentComponent : container.pendingContext = parentComponent;
        container = createUpdate(lane);
        container.payload = { element };
        callback = void 0 === callback ? null : callback;
        null !== callback && (container.callback = callback);
        element = enqueueUpdate(rootFiber, container, lane);
        null !== element && (scheduleUpdateOnFiber(element, rootFiber, lane), entangleTransitions(element, rootFiber, lane));
      }
      function markRetryLaneImpl(fiber, retryLane) {
        fiber = fiber.memoizedState;
        if (null !== fiber && null !== fiber.dehydrated) {
          var a = fiber.retryLane;
          fiber.retryLane = 0 !== a && a < retryLane ? a : retryLane;
        }
      }
      function markRetryLaneIfNotHydrated(fiber, retryLane) {
        markRetryLaneImpl(fiber, retryLane);
        (fiber = fiber.alternate) && markRetryLaneImpl(fiber, retryLane);
      }
      function attemptContinuousHydration(fiber) {
        if (13 === fiber.tag || 31 === fiber.tag) {
          var root2 = enqueueConcurrentRenderForLane(fiber, 67108864);
          null !== root2 && scheduleUpdateOnFiber(root2, fiber, 67108864);
          markRetryLaneIfNotHydrated(fiber, 67108864);
        }
      }
      function attemptHydrationAtCurrentPriority(fiber) {
        if (13 === fiber.tag || 31 === fiber.tag) {
          var lane = requestUpdateLane();
          lane = getBumpedLaneForHydrationByLane(lane);
          var root2 = enqueueConcurrentRenderForLane(fiber, lane);
          null !== root2 && scheduleUpdateOnFiber(root2, fiber, lane);
          markRetryLaneIfNotHydrated(fiber, lane);
        }
      }
      var _enabled = true;
      function dispatchDiscreteEvent(domEventName, eventSystemFlags, container, nativeEvent) {
        var prevTransition = ReactSharedInternals.T;
        ReactSharedInternals.T = null;
        var previousPriority = ReactDOMSharedInternals.p;
        try {
          ReactDOMSharedInternals.p = 2, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
        } finally {
          ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
        }
      }
      function dispatchContinuousEvent(domEventName, eventSystemFlags, container, nativeEvent) {
        var prevTransition = ReactSharedInternals.T;
        ReactSharedInternals.T = null;
        var previousPriority = ReactDOMSharedInternals.p;
        try {
          ReactDOMSharedInternals.p = 8, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
        } finally {
          ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
        }
      }
      function dispatchEvent(domEventName, eventSystemFlags, targetContainer, nativeEvent) {
        if (_enabled) {
          var blockedOn = findInstanceBlockingEvent(nativeEvent);
          if (null === blockedOn)
            dispatchEventForPluginEventSystem(
              domEventName,
              eventSystemFlags,
              nativeEvent,
              return_targetInst,
              targetContainer
            ), clearIfContinuousEvent(domEventName, nativeEvent);
          else if (queueIfContinuousEvent(
            blockedOn,
            domEventName,
            eventSystemFlags,
            targetContainer,
            nativeEvent
          ))
            nativeEvent.stopPropagation();
          else if (clearIfContinuousEvent(domEventName, nativeEvent), eventSystemFlags & 4 && -1 < discreteReplayableEvents.indexOf(domEventName)) {
            for (; null !== blockedOn; ) {
              var fiber = getInstanceFromNode(blockedOn);
              if (null !== fiber)
                switch (fiber.tag) {
                  case 3:
                    fiber = fiber.stateNode;
                    if (fiber.current.memoizedState.isDehydrated) {
                      var lanes = getHighestPriorityLanes(fiber.pendingLanes);
                      if (0 !== lanes) {
                        var root2 = fiber;
                        root2.pendingLanes |= 2;
                        for (root2.entangledLanes |= 2; lanes; ) {
                          var lane = 1 << 31 - clz32(lanes);
                          root2.entanglements[1] |= lane;
                          lanes &= ~lane;
                        }
                        ensureRootIsScheduled(fiber);
                        0 === (executionContext & 6) && (workInProgressRootRenderTargetTime = now() + 500, flushSyncWorkAcrossRoots_impl(0, false));
                      }
                    }
                    break;
                  case 31:
                  case 13:
                    root2 = enqueueConcurrentRenderForLane(fiber, 2), null !== root2 && scheduleUpdateOnFiber(root2, fiber, 2), flushSyncWork$1(), markRetryLaneIfNotHydrated(fiber, 2);
                }
              fiber = findInstanceBlockingEvent(nativeEvent);
              null === fiber && dispatchEventForPluginEventSystem(
                domEventName,
                eventSystemFlags,
                nativeEvent,
                return_targetInst,
                targetContainer
              );
              if (fiber === blockedOn) break;
              blockedOn = fiber;
            }
            null !== blockedOn && nativeEvent.stopPropagation();
          } else
            dispatchEventForPluginEventSystem(
              domEventName,
              eventSystemFlags,
              nativeEvent,
              null,
              targetContainer
            );
        }
      }
      function findInstanceBlockingEvent(nativeEvent) {
        nativeEvent = getEventTarget(nativeEvent);
        return findInstanceBlockingTarget(nativeEvent);
      }
      var return_targetInst = null;
      function findInstanceBlockingTarget(targetNode) {
        return_targetInst = null;
        targetNode = getClosestInstanceFromNode(targetNode);
        if (null !== targetNode) {
          var nearestMounted = getNearestMountedFiber(targetNode);
          if (null === nearestMounted) targetNode = null;
          else {
            var tag = nearestMounted.tag;
            if (13 === tag) {
              targetNode = getSuspenseInstanceFromFiber(nearestMounted);
              if (null !== targetNode) return targetNode;
              targetNode = null;
            } else if (31 === tag) {
              targetNode = getActivityInstanceFromFiber(nearestMounted);
              if (null !== targetNode) return targetNode;
              targetNode = null;
            } else if (3 === tag) {
              if (nearestMounted.stateNode.current.memoizedState.isDehydrated)
                return 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
              targetNode = null;
            } else nearestMounted !== targetNode && (targetNode = null);
          }
        }
        return_targetInst = targetNode;
        return null;
      }
      function getEventPriority(domEventName) {
        switch (domEventName) {
          case "beforetoggle":
          case "cancel":
          case "click":
          case "close":
          case "contextmenu":
          case "copy":
          case "cut":
          case "auxclick":
          case "dblclick":
          case "dragend":
          case "dragstart":
          case "drop":
          case "focusin":
          case "focusout":
          case "input":
          case "invalid":
          case "keydown":
          case "keypress":
          case "keyup":
          case "mousedown":
          case "mouseup":
          case "paste":
          case "pause":
          case "play":
          case "pointercancel":
          case "pointerdown":
          case "pointerup":
          case "ratechange":
          case "reset":
          case "seeked":
          case "submit":
          case "toggle":
          case "touchcancel":
          case "touchend":
          case "touchstart":
          case "volumechange":
          case "change":
          case "selectionchange":
          case "textInput":
          case "compositionstart":
          case "compositionend":
          case "compositionupdate":
          case "beforeblur":
          case "afterblur":
          case "beforeinput":
          case "blur":
          case "fullscreenchange":
          case "fullscreenerror":
          case "focus":
          case "hashchange":
          case "popstate":
          case "select":
          case "selectstart":
            return 2;
          case "drag":
          case "dragenter":
          case "dragexit":
          case "dragleave":
          case "dragover":
          case "mousemove":
          case "mouseout":
          case "mouseover":
          case "pointermove":
          case "pointerout":
          case "pointerover":
          case "resize":
          case "scroll":
          case "touchmove":
          case "wheel":
          case "mouseenter":
          case "mouseleave":
          case "pointerenter":
          case "pointerleave":
            return 8;
          case "message":
            switch (getCurrentPriorityLevel()) {
              case ImmediatePriority:
                return 2;
              case UserBlockingPriority:
                return 8;
              case NormalPriority$1:
              case LowPriority:
                return 32;
              case IdlePriority:
                return 268435456;
              default:
                return 32;
            }
          default:
            return 32;
        }
      }
      var hasScheduledReplayAttempt = false;
      var queuedFocus = null;
      var queuedDrag = null;
      var queuedMouse = null;
      var queuedPointers = /* @__PURE__ */ new Map();
      var queuedPointerCaptures = /* @__PURE__ */ new Map();
      var queuedExplicitHydrationTargets = [];
      var discreteReplayableEvents = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
        " "
      );
      function clearIfContinuousEvent(domEventName, nativeEvent) {
        switch (domEventName) {
          case "focusin":
          case "focusout":
            queuedFocus = null;
            break;
          case "dragenter":
          case "dragleave":
            queuedDrag = null;
            break;
          case "mouseover":
          case "mouseout":
            queuedMouse = null;
            break;
          case "pointerover":
          case "pointerout":
            queuedPointers.delete(nativeEvent.pointerId);
            break;
          case "gotpointercapture":
          case "lostpointercapture":
            queuedPointerCaptures.delete(nativeEvent.pointerId);
        }
      }
      function accumulateOrCreateContinuousQueuedReplayableEvent(existingQueuedEvent, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
        if (null === existingQueuedEvent || existingQueuedEvent.nativeEvent !== nativeEvent)
          return existingQueuedEvent = {
            blockedOn,
            domEventName,
            eventSystemFlags,
            nativeEvent,
            targetContainers: [targetContainer]
          }, null !== blockedOn && (blockedOn = getInstanceFromNode(blockedOn), null !== blockedOn && attemptContinuousHydration(blockedOn)), existingQueuedEvent;
        existingQueuedEvent.eventSystemFlags |= eventSystemFlags;
        blockedOn = existingQueuedEvent.targetContainers;
        null !== targetContainer && -1 === blockedOn.indexOf(targetContainer) && blockedOn.push(targetContainer);
        return existingQueuedEvent;
      }
      function queueIfContinuousEvent(blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
        switch (domEventName) {
          case "focusin":
            return queuedFocus = accumulateOrCreateContinuousQueuedReplayableEvent(
              queuedFocus,
              blockedOn,
              domEventName,
              eventSystemFlags,
              targetContainer,
              nativeEvent
            ), true;
          case "dragenter":
            return queuedDrag = accumulateOrCreateContinuousQueuedReplayableEvent(
              queuedDrag,
              blockedOn,
              domEventName,
              eventSystemFlags,
              targetContainer,
              nativeEvent
            ), true;
          case "mouseover":
            return queuedMouse = accumulateOrCreateContinuousQueuedReplayableEvent(
              queuedMouse,
              blockedOn,
              domEventName,
              eventSystemFlags,
              targetContainer,
              nativeEvent
            ), true;
          case "pointerover":
            var pointerId = nativeEvent.pointerId;
            queuedPointers.set(
              pointerId,
              accumulateOrCreateContinuousQueuedReplayableEvent(
                queuedPointers.get(pointerId) || null,
                blockedOn,
                domEventName,
                eventSystemFlags,
                targetContainer,
                nativeEvent
              )
            );
            return true;
          case "gotpointercapture":
            return pointerId = nativeEvent.pointerId, queuedPointerCaptures.set(
              pointerId,
              accumulateOrCreateContinuousQueuedReplayableEvent(
                queuedPointerCaptures.get(pointerId) || null,
                blockedOn,
                domEventName,
                eventSystemFlags,
                targetContainer,
                nativeEvent
              )
            ), true;
        }
        return false;
      }
      function attemptExplicitHydrationTarget(queuedTarget) {
        var targetInst = getClosestInstanceFromNode(queuedTarget.target);
        if (null !== targetInst) {
          var nearestMounted = getNearestMountedFiber(targetInst);
          if (null !== nearestMounted) {
            if (targetInst = nearestMounted.tag, 13 === targetInst) {
              if (targetInst = getSuspenseInstanceFromFiber(nearestMounted), null !== targetInst) {
                queuedTarget.blockedOn = targetInst;
                runWithPriority(queuedTarget.priority, function() {
                  attemptHydrationAtCurrentPriority(nearestMounted);
                });
                return;
              }
            } else if (31 === targetInst) {
              if (targetInst = getActivityInstanceFromFiber(nearestMounted), null !== targetInst) {
                queuedTarget.blockedOn = targetInst;
                runWithPriority(queuedTarget.priority, function() {
                  attemptHydrationAtCurrentPriority(nearestMounted);
                });
                return;
              }
            } else if (3 === targetInst && nearestMounted.stateNode.current.memoizedState.isDehydrated) {
              queuedTarget.blockedOn = 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
              return;
            }
          }
        }
        queuedTarget.blockedOn = null;
      }
      function attemptReplayContinuousQueuedEvent(queuedEvent) {
        if (null !== queuedEvent.blockedOn) return false;
        for (var targetContainers = queuedEvent.targetContainers; 0 < targetContainers.length; ) {
          var nextBlockedOn = findInstanceBlockingEvent(queuedEvent.nativeEvent);
          if (null === nextBlockedOn) {
            nextBlockedOn = queuedEvent.nativeEvent;
            var nativeEventClone = new nextBlockedOn.constructor(
              nextBlockedOn.type,
              nextBlockedOn
            );
            currentReplayingEvent = nativeEventClone;
            nextBlockedOn.target.dispatchEvent(nativeEventClone);
            currentReplayingEvent = null;
          } else
            return targetContainers = getInstanceFromNode(nextBlockedOn), null !== targetContainers && attemptContinuousHydration(targetContainers), queuedEvent.blockedOn = nextBlockedOn, false;
          targetContainers.shift();
        }
        return true;
      }
      function attemptReplayContinuousQueuedEventInMap(queuedEvent, key, map) {
        attemptReplayContinuousQueuedEvent(queuedEvent) && map.delete(key);
      }
      function replayUnblockedEvents() {
        hasScheduledReplayAttempt = false;
        null !== queuedFocus && attemptReplayContinuousQueuedEvent(queuedFocus) && (queuedFocus = null);
        null !== queuedDrag && attemptReplayContinuousQueuedEvent(queuedDrag) && (queuedDrag = null);
        null !== queuedMouse && attemptReplayContinuousQueuedEvent(queuedMouse) && (queuedMouse = null);
        queuedPointers.forEach(attemptReplayContinuousQueuedEventInMap);
        queuedPointerCaptures.forEach(attemptReplayContinuousQueuedEventInMap);
      }
      function scheduleCallbackIfUnblocked(queuedEvent, unblocked) {
        queuedEvent.blockedOn === unblocked && (queuedEvent.blockedOn = null, hasScheduledReplayAttempt || (hasScheduledReplayAttempt = true, Scheduler.unstable_scheduleCallback(
          Scheduler.unstable_NormalPriority,
          replayUnblockedEvents
        )));
      }
      var lastScheduledReplayQueue = null;
      function scheduleReplayQueueIfNeeded(formReplayingQueue) {
        lastScheduledReplayQueue !== formReplayingQueue && (lastScheduledReplayQueue = formReplayingQueue, Scheduler.unstable_scheduleCallback(
          Scheduler.unstable_NormalPriority,
          function() {
            lastScheduledReplayQueue === formReplayingQueue && (lastScheduledReplayQueue = null);
            for (var i = 0; i < formReplayingQueue.length; i += 3) {
              var form = formReplayingQueue[i], submitterOrAction = formReplayingQueue[i + 1], formData = formReplayingQueue[i + 2];
              if ("function" !== typeof submitterOrAction)
                if (null === findInstanceBlockingTarget(submitterOrAction || form))
                  continue;
                else break;
              var formInst = getInstanceFromNode(form);
              null !== formInst && (formReplayingQueue.splice(i, 3), i -= 3, startHostTransition(
                formInst,
                {
                  pending: true,
                  data: formData,
                  method: form.method,
                  action: submitterOrAction
                },
                submitterOrAction,
                formData
              ));
            }
          }
        ));
      }
      function retryIfBlockedOn(unblocked) {
        function unblock(queuedEvent) {
          return scheduleCallbackIfUnblocked(queuedEvent, unblocked);
        }
        null !== queuedFocus && scheduleCallbackIfUnblocked(queuedFocus, unblocked);
        null !== queuedDrag && scheduleCallbackIfUnblocked(queuedDrag, unblocked);
        null !== queuedMouse && scheduleCallbackIfUnblocked(queuedMouse, unblocked);
        queuedPointers.forEach(unblock);
        queuedPointerCaptures.forEach(unblock);
        for (var i = 0; i < queuedExplicitHydrationTargets.length; i++) {
          var queuedTarget = queuedExplicitHydrationTargets[i];
          queuedTarget.blockedOn === unblocked && (queuedTarget.blockedOn = null);
        }
        for (; 0 < queuedExplicitHydrationTargets.length && (i = queuedExplicitHydrationTargets[0], null === i.blockedOn); )
          attemptExplicitHydrationTarget(i), null === i.blockedOn && queuedExplicitHydrationTargets.shift();
        i = (unblocked.ownerDocument || unblocked).$$reactFormReplay;
        if (null != i)
          for (queuedTarget = 0; queuedTarget < i.length; queuedTarget += 3) {
            var form = i[queuedTarget], submitterOrAction = i[queuedTarget + 1], formProps = form[internalPropsKey] || null;
            if ("function" === typeof submitterOrAction)
              formProps || scheduleReplayQueueIfNeeded(i);
            else if (formProps) {
              var action = null;
              if (submitterOrAction && submitterOrAction.hasAttribute("formAction"))
                if (form = submitterOrAction, formProps = submitterOrAction[internalPropsKey] || null)
                  action = formProps.formAction;
                else {
                  if (null !== findInstanceBlockingTarget(form)) continue;
                }
              else action = formProps.action;
              "function" === typeof action ? i[queuedTarget + 1] = action : (i.splice(queuedTarget, 3), queuedTarget -= 3);
              scheduleReplayQueueIfNeeded(i);
            }
          }
      }
      function defaultOnDefaultTransitionIndicator() {
        function handleNavigate(event) {
          event.canIntercept && "react-transition" === event.info && event.intercept({
            handler: function() {
              return new Promise(function(resolve) {
                return pendingResolve = resolve;
              });
            },
            focusReset: "manual",
            scroll: "manual"
          });
        }
        function handleNavigateComplete() {
          null !== pendingResolve && (pendingResolve(), pendingResolve = null);
          isCancelled || setTimeout(startFakeNavigation, 20);
        }
        function startFakeNavigation() {
          if (!isCancelled && !navigation.transition) {
            var currentEntry = navigation.currentEntry;
            currentEntry && null != currentEntry.url && navigation.navigate(currentEntry.url, {
              state: currentEntry.getState(),
              info: "react-transition",
              history: "replace"
            });
          }
        }
        if ("object" === typeof navigation) {
          var isCancelled = false, pendingResolve = null;
          navigation.addEventListener("navigate", handleNavigate);
          navigation.addEventListener("navigatesuccess", handleNavigateComplete);
          navigation.addEventListener("navigateerror", handleNavigateComplete);
          setTimeout(startFakeNavigation, 100);
          return function() {
            isCancelled = true;
            navigation.removeEventListener("navigate", handleNavigate);
            navigation.removeEventListener("navigatesuccess", handleNavigateComplete);
            navigation.removeEventListener("navigateerror", handleNavigateComplete);
            null !== pendingResolve && (pendingResolve(), pendingResolve = null);
          };
        }
      }
      function ReactDOMRoot(internalRoot) {
        this._internalRoot = internalRoot;
      }
      ReactDOMHydrationRoot.prototype.render = ReactDOMRoot.prototype.render = function(children) {
        var root2 = this._internalRoot;
        if (null === root2) throw Error(formatProdErrorMessage(409));
        var current = root2.current, lane = requestUpdateLane();
        updateContainerImpl(current, lane, children, root2, null, null);
      };
      ReactDOMHydrationRoot.prototype.unmount = ReactDOMRoot.prototype.unmount = function() {
        var root2 = this._internalRoot;
        if (null !== root2) {
          this._internalRoot = null;
          var container = root2.containerInfo;
          updateContainerImpl(root2.current, 2, null, root2, null, null);
          flushSyncWork$1();
          container[internalContainerInstanceKey] = null;
        }
      };
      function ReactDOMHydrationRoot(internalRoot) {
        this._internalRoot = internalRoot;
      }
      ReactDOMHydrationRoot.prototype.unstable_scheduleHydration = function(target) {
        if (target) {
          var updatePriority = resolveUpdatePriority();
          target = { blockedOn: null, target, priority: updatePriority };
          for (var i = 0; i < queuedExplicitHydrationTargets.length && 0 !== updatePriority && updatePriority < queuedExplicitHydrationTargets[i].priority; i++) ;
          queuedExplicitHydrationTargets.splice(i, 0, target);
          0 === i && attemptExplicitHydrationTarget(target);
        }
      };
      var isomorphicReactPackageVersion$jscomp$inline_2043 = React11.version;
      if ("19.3.1" !== isomorphicReactPackageVersion$jscomp$inline_2043)
        throw Error(
          formatProdErrorMessage(
            527,
            isomorphicReactPackageVersion$jscomp$inline_2043,
            "19.3.1"
          )
        );
      ReactDOMSharedInternals.findDOMNode = function(componentOrElement) {
        var fiber = componentOrElement._reactInternals;
        if (void 0 === fiber) {
          if ("function" === typeof componentOrElement.render)
            throw Error(formatProdErrorMessage(188));
          componentOrElement = Object.keys(componentOrElement).join(",");
          throw Error(formatProdErrorMessage(268, componentOrElement));
        }
        componentOrElement = findCurrentFiberUsingSlowPath(fiber);
        componentOrElement = null !== componentOrElement ? findCurrentHostFiberImpl(componentOrElement) : null;
        componentOrElement = null === componentOrElement ? null : componentOrElement.stateNode;
        return componentOrElement;
      };
      var internals$jscomp$inline_2586 = {
        bundleType: 0,
        version: "19.3.1",
        rendererPackageName: "react-dom",
        currentDispatcherRef: ReactSharedInternals,
        reconcilerVersion: "19.3.1"
      };
      if ("undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__) {
        hook$jscomp$inline_2587 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
        if (!hook$jscomp$inline_2587.isDisabled && hook$jscomp$inline_2587.supportsFiber)
          try {
            rendererID = hook$jscomp$inline_2587.inject(
              internals$jscomp$inline_2586
            ), injectedHook = hook$jscomp$inline_2587;
          } catch (err) {
          }
      }
      var hook$jscomp$inline_2587;
      exports.createRoot = function(container, options2) {
        if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
        var isStrictMode = false, identifierPrefix = "", onUncaughtError = defaultOnUncaughtError, onCaughtError = defaultOnCaughtError, onRecoverableError = defaultOnRecoverableError;
        null !== options2 && void 0 !== options2 && (true === options2.unstable_strictMode && (isStrictMode = true), void 0 !== options2.identifierPrefix && (identifierPrefix = options2.identifierPrefix), void 0 !== options2.onUncaughtError && (onUncaughtError = options2.onUncaughtError), void 0 !== options2.onCaughtError && (onCaughtError = options2.onCaughtError), void 0 !== options2.onRecoverableError && (onRecoverableError = options2.onRecoverableError));
        options2 = createFiberRoot(
          container,
          1,
          false,
          null,
          null,
          isStrictMode,
          identifierPrefix,
          null,
          onUncaughtError,
          onCaughtError,
          onRecoverableError,
          defaultOnDefaultTransitionIndicator
        );
        container[internalContainerInstanceKey] = options2.current;
        listenToAllSupportedEvents(container);
        return new ReactDOMRoot(options2);
      };
      exports.hydrateRoot = function(container, initialChildren, options2) {
        if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
        var isStrictMode = false, identifierPrefix = "", onUncaughtError = defaultOnUncaughtError, onCaughtError = defaultOnCaughtError, onRecoverableError = defaultOnRecoverableError, formState = null;
        null !== options2 && void 0 !== options2 && (true === options2.unstable_strictMode && (isStrictMode = true), void 0 !== options2.identifierPrefix && (identifierPrefix = options2.identifierPrefix), void 0 !== options2.onUncaughtError && (onUncaughtError = options2.onUncaughtError), void 0 !== options2.onCaughtError && (onCaughtError = options2.onCaughtError), void 0 !== options2.onRecoverableError && (onRecoverableError = options2.onRecoverableError), void 0 !== options2.formState && (formState = options2.formState));
        initialChildren = createFiberRoot(
          container,
          1,
          true,
          initialChildren,
          null != options2 ? options2 : null,
          isStrictMode,
          identifierPrefix,
          formState,
          onUncaughtError,
          onCaughtError,
          onRecoverableError,
          defaultOnDefaultTransitionIndicator
        );
        initialChildren.context = getContextForSubtree(null);
        options2 = initialChildren.current;
        isStrictMode = requestUpdateLane();
        isStrictMode = getBumpedLaneForHydrationByLane(isStrictMode);
        identifierPrefix = createUpdate(isStrictMode);
        identifierPrefix.callback = null;
        enqueueUpdate(options2, identifierPrefix, isStrictMode);
        options2 = isStrictMode;
        initialChildren.current.lanes = options2;
        markRootUpdated$1(initialChildren, options2);
        ensureRootIsScheduled(initialChildren);
        container[internalContainerInstanceKey] = initialChildren.current;
        listenToAllSupportedEvents(container);
        return new ReactDOMHydrationRoot(initialChildren);
      };
      exports.version = "19.3.1";
    }
  });

  // node_modules/react-dom/client.js
  var require_client = __commonJS({
    "node_modules/react-dom/client.js"(exports, module) {
      "use strict";
      function checkDCE() {
        if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") {
          return;
        }
        if (false) {
          throw new Error("^_^");
        }
        try {
          __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
        } catch (err) {
          console.error(err);
        }
      }
      if (true) {
        checkDCE();
        module.exports = require_react_dom_client_production();
      } else {
        module.exports = null;
      }
    }
  });

  // node_modules/react/cjs/react-jsx-runtime.production.js
  var require_react_jsx_runtime_production = __commonJS({
    "node_modules/react/cjs/react-jsx-runtime.production.js"(exports) {
      "use strict";
      var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
      var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
      function jsxProd(type, config, maybeKey) {
        var key = null;
        void 0 !== maybeKey && (key = "" + maybeKey);
        void 0 !== config.key && (key = "" + config.key);
        if ("key" in config) {
          maybeKey = {};
          for (var propName in config)
            "key" !== propName && (maybeKey[propName] = config[propName]);
        } else maybeKey = config;
        config = maybeKey.ref;
        return {
          $$typeof: REACT_ELEMENT_TYPE,
          type,
          key,
          ref: void 0 !== config ? config : null,
          props: maybeKey
        };
      }
      exports.Fragment = REACT_FRAGMENT_TYPE;
      exports.jsx = jsxProd;
      exports.jsxs = jsxProd;
    }
  });

  // node_modules/react/jsx-runtime.js
  var require_jsx_runtime = __commonJS({
    "node_modules/react/jsx-runtime.js"(exports, module) {
      "use strict";
      if (true) {
        module.exports = require_react_jsx_runtime_production();
      } else {
        module.exports = null;
      }
    }
  });

  // src/main.jsx
  var import_react10 = __toESM(require_react(), 1);
  var import_client = __toESM(require_client(), 1);

  // src/App.jsx
  var import_react9 = __toESM(require_react(), 1);

  // src/constants/hexGrid.js
  var CANVAS_W = 860;
  var CANVAS_H = 620;
  var HEX_W = 90;
  var TILE_W = HEX_W;
  var HEX_RX = HEX_W / 2;
  var HEX_RY = 38;
  var HEX_ROW_H = 57;
  var BOARD_X = (CANVAS_W - 7.5 * HEX_W) / 2;
  var BOARD_Y = 16;
  var BENCH_Y = BOARD_Y + 7 * HEX_ROW_H + 2 * HEX_RY + 26;
  var BENCH_W = 78;
  var BENCH_H = 62;
  var BENCH_X = (CANVAS_W - 9 * BENCH_W) / 2;
  var COST_COLORS = {
    0: "#e879f9",
    1: "#8a9199",
    2: "#3fb86a",
    3: "#3a8fe0",
    4: "#b050d8",
    5: "#e8b030",
    6: "#f43f5e",
    7: "#a855f7"
  };
  function hexCenter(vr, c) {
    const offset = vr % 2 === 1 ? HEX_W * 0.5 : 0;
    return {
      x: BOARD_X + offset + (c + 0.5) * HEX_W,
      y: BOARD_Y + HEX_RY + vr * HEX_ROW_H
    };
  }
  function pointInHex(px, py, cx, cy, rx = HEX_RX, ry = HEX_RY) {
    const dx = Math.abs(px - cx);
    const dy = Math.abs(py - cy);
    if (dx > rx || dy > ry) return false;
    return dy / ry + 0.5 * (dx / rx) <= 1.001;
  }
  function toScreen(tileX, tileZ) {
    const vrFloat = 7.5 - tileZ;
    const stagger = 0.25 * (1 - Math.cos(Math.PI * vrFloat));
    return {
      x: BOARD_X + (tileX + stagger) * HEX_W,
      y: BOARD_Y + HEX_RY + vrFloat * HEX_ROW_H
    };
  }
  function getCanvasCoords(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    return {
      cx: (clientX - rect.left) * scaleX,
      cy: (clientY - rect.top) * scaleY
    };
  }
  function hitTestBoardOrBench(canvas, clientX, clientY) {
    const { cx, cy } = getCanvasCoords(canvas, clientX, clientY);
    for (let vr = 0; vr < 8; vr++) {
      for (let c = 0; c < 7; c++) {
        const hc = hexCenter(vr, c);
        if (pointInHex(cx, cy, hc.x, hc.y, HEX_RX, HEX_RY)) {
          return { area: "board", visualRow: vr, row: 7 - vr, col: c };
        }
      }
    }
    if (cx >= BENCH_X && cx < BENCH_X + 9 * BENCH_W && cy >= BENCH_Y && cy < BENCH_Y + BENCH_H) {
      const slot = Math.floor((cx - BENCH_X) / BENCH_W);
      return { area: "bench", slot };
    }
    return null;
  }
  function hitTestDropTile(cx, cy) {
    let best = null;
    let bestDist = 1.08;
    for (let vr = 4; vr < 8; vr++) {
      for (let c = 0; c < 7; c++) {
        const hc = hexCenter(vr, c);
        if (pointInHex(cx, cy, hc.x, hc.y, HEX_RX, HEX_RY)) {
          return { area: "board", row: 7 - vr, col: c };
        }
        const d = Math.hypot((cx - hc.x) / HEX_RX, (cy - hc.y) / HEX_RY);
        if (d <= bestDist) {
          bestDist = d;
          best = { area: "board", row: 7 - vr, col: c };
        }
      }
    }
    if (best) return best;
    if (cy >= BENCH_Y - 12 && cy <= BENCH_Y + BENCH_H + 12) {
      const slot = Math.floor((cx - BENCH_X) / BENCH_W);
      if (slot >= 0 && slot < 9) {
        return { area: "bench", slot };
      }
    }
    return null;
  }
  function sameLoc(a, b) {
    if (!a || !b || a.area !== b.area) return false;
    if (a.area === "board") return a.row === b.row && a.col === b.col;
    return a.slot === b.slot;
  }

  // src/canvas/boardRenderer.js
  var THEME_PALETTES = {
    fire: ["#f97316", "#ef4444", "#fde047", "#fb923c"],
    frost: ["#67e8f9", "#bae6fd", "#ffffff", "#38bdf8"],
    void: ["#a855f7", "#c084fc", "#e879f9", "#6b21a8"],
    poison: ["#4ade80", "#84cc16", "#bef264", "#16a34a"],
    water: ["#38bdf8", "#0ea5e9", "#bae6fd", "#0284c7"],
    lightning: ["#fde047", "#fef08a", "#38bdf8", "#facc15"],
    gold: ["#f5c451", "#fde047", "#f59e0b", "#fef3c7"],
    blood: ["#fb7185", "#e11d48", "#fda4af", "#be123c"],
    holy: ["#fef08a", "#ffffff", "#fde047", "#34d399"],
    sonic: ["#2dd4bf", "#14b8a6", "#99f6e4", "#0f766e"],
    physical: ["#f8fafc", "#cbd5e1", "#fbbf24", "#94a3b8"],
    note: ["#f472b6", "#a855f7", "#38bdf8", "#fde047"],
    petal: ["#fde047", "#f9a8d4", "#4ade80", "#fef08a"],
    sand: ["#eab308", "#d97706", "#fef08a", "#b45309"],
    milk: ["#ffffff", "#e2e8f0", "#4ade80", "#bae6fd"],
    feather: ["#ffffff", "#fef3c7", "#fbbf24", "#e2e8f0"],
    explosion: ["#f97316", "#fde047", "#ef4444", "#64748b"]
  };
  var SHIELD_ITEM_IDS = /* @__PURE__ */ new Set([
    "tacticians_shield",
    "bramble_vest",
    "gargoyle_stoneplate",
    "protectors_vow",
    "aegis_of_dawn",
    "aegis_of_dusk",
    "steadfast_heart",
    "gold_protection"
  ]);
  function createBoardRenderer() {
    const imgCache = /* @__PURE__ */ new Map();
    const unitAnim = /* @__PURE__ */ new Map();
    const knownStars = /* @__PURE__ */ new Map();
    const knownPos = /* @__PURE__ */ new Map();
    let animEffects = [];
    let particles = [];
    let floatingTexts = [];
    let lastFrameTime = performance.now();
    let smoothCarouselAngle = 0;
    let lastServerCarouselKey = "";
    const CAROUSEL_CX = 430;
    const CAROUSEL_CY = 310;
    const CAROUSEL_R = 195;
    function getCarouselAngle(carousel, dt = 0) {
      if (!carousel) return 0;
      const key = `${carousel.number}_${carousel.label}`;
      if (key !== lastServerCarouselKey) {
        lastServerCarouselKey = key;
        smoothCarouselAngle = carousel.angleOffset || 0;
      } else {
        if (dt > 0) {
          smoothCarouselAngle += 0.55 * dt;
        }
        const serverAngle = carousel.angleOffset || 0;
        let diff = serverAngle - smoothCarouselAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) > 0.35) {
          smoothCarouselAngle = serverAngle;
        } else {
          smoothCarouselAngle += diff * Math.min(1, (dt || 0.016) * 8);
        }
      }
      return smoothCarouselAngle;
    }
    function hitTestCarouselEntry(state, cx, cy) {
      if (!state || state.phase !== "CAROUSEL" || !state.carousel?.entries) return null;
      const angle = getCarouselAngle(state.carousel, 0);
      let best = null;
      let bestD = 44;
      for (const entry of state.carousel.entries) {
        const a = (entry.baseAngle || 0) + angle;
        const ex = CAROUSEL_CX + Math.cos(a) * CAROUSEL_R;
        const ey = CAROUSEL_CY + Math.sin(a) * CAROUSEL_R;
        const d = Math.hypot(cx - ex, cy - ey);
        if (d <= bestD) {
          bestD = d;
          best = entry;
        }
      }
      return best;
    }
    function getImg(src) {
      if (!src) return null;
      let img = imgCache.get(src);
      if (!img) {
        img = new Image();
        img.src = src;
        imgCache.set(src, img);
      }
      return img.complete && img.naturalWidth > 0 ? img : null;
    }
    function preloadManifest(m) {
      if (!m) return;
      const urls = /* @__PURE__ */ new Set([
        ...Object.values(m.mobs || {}),
        ...Object.values(m.traits || {}),
        ...Object.values(m.items || {}).map((x) => x.src)
      ]);
      for (const u of urls) getImg(u);
    }
    function getAnim(uid, x = 0, z = 0) {
      let a = unitAnim.get(uid);
      if (!a) {
        a = {
          rx: x,
          rz: z,
          moving: false,
          lungeT: 0,
          lungeDx: 0,
          lungeDy: 0,
          castT: 0,
          hitFlashT: 0,
          shakeT: 0,
          phase: Math.random() * Math.PI * 2
        };
        unitAnim.set(uid, a);
      }
      return a;
    }
    function spawnParticles(sx, sy, theme, count = 8, speed = 85, opts = {}) {
      if (particles.length > 360) return;
      const pal = THEME_PALETTES[theme] || THEME_PALETTES.physical;
      for (let i = 0; i < count; i++) {
        const ang = opts.angle != null ? opts.angle + (Math.random() - 0.5) * 1.1 : Math.random() * Math.PI * 2;
        const spd = speed * (0.4 + Math.random() * 0.85);
        const isFire = theme === "fire" || theme === "explosion";
        const isPoison = theme === "poison";
        const isHeal = theme === "heal";
        const isFrost = theme === "frost";
        const isNote = theme === "note";
        const isPetal = theme === "petal";
        particles.push({
          x: sx + (Math.random() - 0.5) * (opts.spread || 8),
          y: sy + (Math.random() - 0.5) * (opts.spread || 8),
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - (isFire || isPoison || isHeal || isNote ? 45 : isFrost || isPetal ? 18 : 20),
          gravity: isFire || isPoison || isHeal || isNote ? -35 : isFrost || isPetal ? 35 : 180,
          size: opts.size || 3 + Math.random() * 4,
          life: 0,
          maxLife: (opts.life || 0.42) * (0.7 + Math.random() * 0.6),
          color: isHeal ? "#4ade80" : pal[i % pal.length],
          shape: isNote ? "note" : isPetal ? "petal" : isPoison || theme === "water" || theme === "milk" ? "circle" : isFrost || theme === "gold" || theme === "holy" ? "diamond" : isHeal ? "plus" : "square"
        });
      }
    }
    function spawnFloatingText(sx, sy, text, color, scale = 1) {
      if (floatingTexts.length > 50) floatingTexts.shift();
      floatingTexts.push({
        x: sx + (Math.random() - 0.5) * 18,
        y: sy - 22,
        vy: -42,
        text,
        color,
        scale,
        life: 0,
        maxLife: 0.72
      });
    }
    function handleCombatEvents(events, now) {
      for (const e of events) {
        if (e.type === "attack") {
          const p1 = toScreen(e.x1, e.z1);
          const p2 = toScreen(e.x2, e.z2);
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const len = Math.max(1, Math.hypot(dx, dy));
          const a = getAnim(e.attackerId, e.x1, e.z1);
          a.lungeT = 1;
          a.lungeDx = dx / len;
          a.lungeDy = dy / len;
          if (!e.ranged) {
            animEffects.push({
              type: "slashArc",
              x: p2.x - dx / len * 14,
              y: p2.y - dy / len * 14,
              angle: Math.atan2(dy, dx),
              color: e.color || "#fde047",
              bornAt: now,
              dur: 220
            });
          }
        } else if (e.type === "cast") {
          const p = toScreen(e.x, e.z);
          const a = getAnim(e.unitId, e.x, e.z);
          a.castT = 1;
          const castTheme = e.theme || "void";
          const profile = e.champId === "frog" ? { count: 18, speed: 95, size: 4, spread: 10 } : e.champId?.startsWith("creeper_") ? { count: 26, speed: 170, size: 6, spread: 15 } : e.champId === "iceologer" ? { count: 22, speed: 80, size: 5, spread: 13 } : e.champId === "ender_dragon" ? { count: 30, speed: 145, size: 6, spread: 18 } : { count: 14, speed: 110, size: 5, spread: 8 };
          spawnParticles(p.x, p.y - 6, castTheme, profile.count, profile.speed, { life: 0.5, size: profile.size, spread: profile.spread });
          const color = (THEME_PALETTES[castTheme] || THEME_PALETTES.void)[0];
          const style = e.vfxStyle || "burst";
          animEffects.push({ type: "ring", x: e.x, z: e.z, radius: style === "nova" ? 1.8 : 1.3, color, theme: castTheme, bornAt: now, dur: style === "shield" ? 520 : 340 });
          if (style === "wave" || style === "nova" || style === "shield") {
            animEffects.push({ type: "ring", x: e.x, z: e.z, radius: style === "nova" ? 2.8 : 2, color, theme: castTheme, bornAt: now + 45, dur: 520 });
          }
          if (style === "dash" && Number.isFinite(e.tx) && Number.isFinite(e.tz)) {
            animEffects.push({ type: "castTrail", x1: e.x, z1: e.z, x2: e.tx, z2: e.tz, color, theme: castTheme, bornAt: now, dur: 360 });
          }
          if (style === "spiral" || style === "cross" || style === "meteor") {
            animEffects.push({ type: "castGlyph", x: e.x, z: e.z, style, color, theme: castTheme, bornAt: now, dur: 520 });
          }
        } else if (e.type === "hit") {
          const p = toScreen(e.x, e.z);
          const a = getAnim(e.targetId, e.x, e.z);
          a.hitFlashT = 1;
          a.shakeT = 1;
          spawnParticles(p.x, p.y - 6, e.theme || "physical", e.isCrit || e.isSkill ? 8 : 4, e.isCrit ? 115 : 70, {
            size: 3.5,
            life: 0.35
          });
          const color = e.isCrit ? "#fb923c" : e.isTrue ? "#fde047" : e.isMagic ? "#c084fc" : "#f8fafc";
          const label = e.isCrit ? `\u2726${e.amount}` : `${e.amount}`;
          spawnFloatingText(p.x, p.y, label, color, e.isCrit ? 1.28 : e.isSkill ? 1.12 : 0.95);
        } else if (e.type === "heal") {
          const p = toScreen(e.x, e.z);
          spawnParticles(p.x, p.y - 6, "heal", 5, 45, { size: 4.5, life: 0.55 });
          spawnFloatingText(p.x, p.y - 8, `+${e.amount}`, "#4ade80", 1.02);
        } else if (e.type === "death") {
          const p = toScreen(e.x, e.z);
          spawnParticles(p.x, p.y - 4, e.theme || "physical", 20, 150, { size: 5.5, life: 0.65, spread: 14 });
          animEffects.push({
            type: "ring",
            x: e.x,
            z: e.z,
            radius: 1.1,
            color: "#fb7185",
            bornAt: now,
            dur: 380
          });
        } else if (e.type === "teleport") {
          const p1 = toScreen(e.x1, e.z1);
          const p2 = toScreen(e.x2, e.z2);
          spawnParticles(p1.x, p1.y - 6, e.theme || "void", 10, 80, { life: 0.4, size: 4 });
          spawnParticles(p2.x, p2.y - 6, e.theme || "void", 14, 110, { life: 0.5, size: 5 });
          animEffects.push({ type: "ring", x: e.x1, z: e.z1, radius: 1, color: "#a855f7", bornAt: now, dur: 280 });
          animEffects.push({ type: "ring", x: e.x2, z: e.z2, radius: 1.3, color: "#c084fc", bornAt: now, dur: 320 });
        } else if (e.type === "knockup") {
          const p1 = toScreen(e.x1, e.z1);
          const p2 = toScreen(e.x2, e.z2);
          spawnParticles(p1.x, p1.y - 6, e.theme || "sonic", 10, 95, { life: 0.38, size: 4, spread: 8 });
          spawnParticles(p2.x, p2.y - 8, e.theme || "sonic", 14, 125, { life: 0.5, size: 4.5, spread: 10 });
          animEffects.push({ type: "knockup", x1: e.x1, z1: e.z1, x2: e.x2, z2: e.z2, color: "#eab308", theme: e.theme || "sonic", bornAt: now, dur: 420 });
        } else if (e.type === "illusionClones") {
          const p = toScreen(e.x, e.z);
          spawnParticles(p.x, p.y - 8, "void", Math.min(28, 8 + e.count), 75, { life: 0.65, size: 4, spread: 22 });
          animEffects.push({ type: "illusionClones", x: e.x, z: e.z, count: e.count, color: "#c084fc", bornAt: now, dur: 900 });
        } else if (e.type === "explosion") {
          const p = toScreen(e.x, e.z);
          spawnParticles(p.x, p.y - 6, "explosion", 24, 175, { life: 0.6, size: 6, spread: 14 });
          animEffects.push({
            type: "ring",
            x: e.x,
            z: e.z,
            radius: e.radius || 2,
            color: "#f97316",
            theme: "explosion",
            bornAt: now,
            dur: 420
          });
        } else if (e.type === "allyBeam") {
          const p2 = toScreen(e.x2, e.z2);
          spawnParticles(p2.x, p2.y - 6, "heal", 6, 45, { life: 0.5, size: 4.5 });
          animEffects.push({ ...e, bornAt: now, dur: 360 });
        } else if (e.type === "projectile" || e.type === "beam" || e.type === "ring" || e.type === "slash") {
          animEffects.push({ ...e, bornAt: now, dur: e.type === "ring" ? 380 : 280 });
          if (e.type === "beam" && e.theme) {
            const p2 = toScreen(e.x2, e.z2);
            spawnParticles(p2.x, p2.y, e.theme, 6, 80, { life: 0.3 });
          }
        } else if (e.type === "skillFx") {
          const durMap = {
            creeper_fuse: 450,
            creeper_1: 600,
            skeleton: 680,
            husk: 620,
            moobloom: 680,
            farmer: 580,
            salmon: 480,
            glare: 480,
            chicken: 540,
            duck: 560,
            sheep_wool: 650,
            vindicator: 620,
            spider: 620,
            pufferfish: 640,
            mooshroom: 620,
            armadillo: 620,
            spider_web: 620,
            copper_golem: 480,
            penguin: 520,
            firefly: 600,
            bat: 480,
            longn: 260,
            wolf_howl: 540,
            evoker: 620,
            guardian: 560,
            happy_ghast: 620,
            strider: 600,
            turtle: 620,
            camel_stomp: 600,
            panda: 580,
            glow_squid: 540,
            dolphin: 620,
            librarian: 620,
            iceologer: 680,
            capybara: 660,
            entity303: 640,
            golden_eden: 720,
            desert_scorpion: 600,
            ravager: 620,
            ravager_blast: 580,
            piglin_brute: 620,
            zoglin: 620,
            slime: 580,
            snow_golem: 520,
            weaponsmith: 620,
            vex: 560,
            allay: 600,
            enderman_rage: 600,
            enderman: 520,
            creeper_4: 580,
            axolotl: 520,
            nautilus: 640,
            barnacle: 640,
            great_white_shark: 600,
            lion: 620,
            komodo_dragon: 660,
            vulture: 560,
            iron_golem: 620,
            meow: 640,
            illusioner: 680,
            magma_cube: 620,
            ghast: 660,
            elder_guardian: 620,
            creaking: 640,
            sniffer: 760,
            warden: 720,
            creeper_5: 620,
            breeze: 640,
            blaze: 640,
            wandering_trader: 620,
            frog_green: 620,
            frog_warm: 620,
            frog_cold: 560,
            wildfire_erupt: 760,
            wildfire: 600,
            mammoth: 520,
            mammoth_p2: 760,
            whale: 700,
            whale_chomp: 600,
            qmynh: 820,
            wither_boss: 680,
            ender_dragon: 780,
            null_entity: 620,
            herobrine: 820,
            ocean_coral: 660,
            sea_breeze: 640,
            golem_summon: 780,
            iron_golem_inferno: 580,
            piglet_summon: 620,
            slime_split: 580,
            creaking_drop: 720,
            illusion_clone: 500,
            dragon_hazard: 660,
            zombie_nautilus: 660,
            wither_skeleton_4: 660,
            creeper_death: 640
          };
          const duration = durMap[e.fx] || 460;
          animEffects.push({ ...e, bornAt: now, dur: duration });
          const ps = toScreen(e.x1, e.z1);
          const pe = toScreen(e.x2 ?? e.x1, e.z2 ?? e.z1);
          if (e.theme) {
            spawnParticles(pe.x, pe.y - 6, e.theme, e.fx === "creeper_1" ? 22 : 10, e.fx === "creeper_1" ? 160 : 95, { life: 0.45, size: 4.5, spread: 10 });
            if (e.x2 !== e.x1 || e.z2 !== e.z1) {
              spawnParticles(ps.x, ps.y - 6, e.theme, 6, 70, { life: 0.38, size: 3.8, spread: 8 });
            }
          }
        }
      }
    }
    function clearCombatAnims() {
      unitAnim.clear();
    }
    function findCombatUnitAt(state, cx, cy, ownOnly = false) {
      if (!state || state.phase !== "COMBAT" || !state.combat) return null;
      const pool = ownOnly ? state.combat.homeUnits : [...state.combat.homeUnits, ...state.combat.awayUnits];
      let best = null;
      let bestDist = 36;
      for (const u of pool) {
        if (!u.alive) continue;
        const a = getAnim(u.id, u.x, u.z);
        const pos = toScreen(a.rx, a.rz);
        const d = Math.hypot(cx - pos.x, cy - pos.y);
        if (d <= bestDist) {
          bestDist = d;
          best = u;
        }
      }
      return best;
    }
    function renderFrame(ctx, canvas, now, frameCtx) {
      const { state, byChamp, byItem, manifest, selectedLoc, unitDrag, itemDrag, hoveredCarouselIdx } = frameCtx;
      const nowSec = now * 1e-3;
      const dt = Math.max(1e-3, Math.min(0.05, (now - lastFrameTime) / 1e3));
      lastFrameTime = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      function isPinned(champId) {
        if (!state?.self) return false;
        const def = byChamp[champId];
        if (!def) return false;
        if (state.self.pinnedOrigin && def.origins.includes(state.self.pinnedOrigin)) return true;
        if (state.self.pinnedClass && def.traitClass === state.self.pinnedClass) return true;
        return false;
      }
      function traceHexPath(cx, cy, rx = HEX_RX - 2.5, ry = HEX_RY - 2.5) {
        ctx.beginPath();
        ctx.moveTo(cx, cy - ry);
        ctx.lineTo(cx + rx, cy - ry * 0.5);
        ctx.lineTo(cx + rx, cy + ry * 0.5);
        ctx.lineTo(cx, cy + ry);
        ctx.lineTo(cx - rx, cy + ry * 0.5);
        ctx.lineTo(cx - rx, cy - ry * 0.5);
        ctx.closePath();
      }
      function drawDropRing(x, y, color) {
        ctx.save();
        ctx.strokeStyle = color || "#fbbf24";
        ctx.lineWidth = 3;
        ctx.shadowColor = color || "#fbbf24";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.ellipse(x, y + 18, 25, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      function drawLightningBolt(x1, y1, x2, y2, color) {
        ctx.save();
        ctx.strokeStyle = color || "#fde047";
        ctx.lineWidth = 2.5;
        ctx.shadowColor = color || "#fde047";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        const segs = 5;
        for (let i = 1; i < segs; i++) {
          const t = i / segs;
          const jx = (Math.random() - 0.5) * 18;
          const jy = (Math.random() - 0.5) * 18;
          ctx.lineTo(x1 + (x2 - x1) * t + jx, y1 + (y2 - y1) * t + jy);
        }
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      }
      function drawBox(x, y, w, h, fill, stroke = "#0b0f17") {
        ctx.fillStyle = fill;
        ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      }
      function pickHeldWeaponSrc(unit, model) {
        const items = unit.itemIds || [];
        for (const id of items) {
          const it = byItem[id];
          if (it && (it.ad || it.ap || it.as || it.crit || it.category === "ARTIFACT" || it.category === "GOLDEN_SWINE")) {
            const src = manifest.items?.[id]?.src;
            if (src) return src;
          }
        }
        if (items.length > 0 && manifest.items?.[items[0]]?.src) {
          return manifest.items[items[0]].src;
        }
        return model?.weapon || null;
      }
      function emitAmbientItemParticles(px, py, unit) {
        const items = unit.itemIds || [];
        if (Math.random() > 0.08) return;
        if (items.includes("sunfire_cape")) spawnParticles(px, py - 8, "fire", 1, 25, { size: 3.5, life: 0.45, spread: 14 });
        else if (items.includes("ionic_spark") || items.includes("statikk_shiv")) spawnParticles(px, py - 10, "lightning", 1, 35, { size: 3, life: 0.3, spread: 16 });
        else if (items.includes("warmogs_armor") || items.includes("spirit_visage")) spawnParticles(px, py - 10, "heal", 1, 20, { size: 3.5, life: 0.5, spread: 14 });
        else if (items.includes("rabadons_deathcap") || items.includes("archangels_staff") || items.includes("void_staff")) spawnParticles(px, py - 10, "void", 1, 24, { size: 3, life: 0.45, spread: 14 });
        else if (items.some((id) => id.startsWith("gold_"))) spawnParticles(px, py - 10, "gold", 1, 25, { size: 3.5, life: 0.45, spread: 16 });
      }
      function drawMobModel(px, py, unit, isEnemy, selected, pinned, anim) {
        const def = byChamp[unit.champId];
        const costColor = COST_COLORS[def?.cost ?? 1] || "#94a3b8";
        const model = manifest.mobModels?.[unit.champId] || { archetype: "biped", scale: 1, primary: "#64748b", secondary: "#475569" };
        const arch = model.archetype || "biped";
        const starScale = unit.star === 3 ? 1.18 : unit.star === 2 ? 1.08 : 1;
        const sc = (model.scale || 1) * starScale;
        const phase = anim ? anim.phase : unit.champId.charCodeAt(0) * 0.7;
        const isMoving = anim ? anim.moving : false;
        const walkOsc = isMoving ? Math.sin(now * 0.02 + phase) : Math.sin(now * 4e-3 + phase) * 0.15;
        const hop = isMoving ? Math.abs(Math.sin(now * 0.02 + phase)) * 4.5 : Math.sin(now * 5e-3 + phase) * 1.4;
        const castLift = anim && anim.castT > 0 ? Math.sin(anim.castT * Math.PI) * 12 : 0;
        const lungeX = anim && anim.lungeT > 0 ? anim.lungeDx * Math.sin(anim.lungeT * Math.PI) * 10 : 0;
        const lungeY = anim && anim.lungeT > 0 ? anim.lungeDy * Math.sin(anim.lungeT * Math.PI) * 10 : 0;
        const shakeX = anim && anim.shakeT > 0 ? Math.sin(anim.shakeT * 40) * 4 * anim.shakeT : 0;
        const cx = px + lungeX + shakeX;
        const floatY = arch === "flying" || arch === "boss" ? 7 + Math.sin(now * 7e-3 + phase) * 3 : 0;
        const cy = py + lungeY - hop - castLift - floatY;
        const headSz = Math.round(22 * sc);
        const hx = Math.round(cx - headSz / 2);
        const hy = Math.round(cy - headSz * 0.92);
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
        ctx.beginPath();
        ctx.ellipse(px, py + 17, 17 * sc, 7 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
        if (arch === "aquatic" || arch === "aquatic_large") {
          ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
          ctx.lineWidth = 1.5;
          const rip = 16 + Math.sin(now * 6e-3 + phase) * 2.5;
          ctx.beginPath();
          ctx.ellipse(px, py + 16, rip * sc, rip * 0.42 * sc, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.strokeStyle = isEnemy ? "rgba(251, 113, 133, 0.72)" : "rgba(52, 211, 153, 0.65)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(px, py + 16, 18 * sc, 7.5 * sc, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (pinned) {
          ctx.strokeStyle = "#c084fc";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(px, py + 16, 22 * sc, 9.5 * sc, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (selected) {
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(px, py + 16, 23 * sc, 10 * sc, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        const swing = anim && anim.lungeT > 0 ? Math.sin(anim.lungeT * Math.PI) * 1.4 : walkOsc * 0.4;
        const pri = model.primary || "#64748b";
        const sec = model.secondary || "#475569";
        if (arch === "flying") {
          const flap = Math.sin(now * 0.026 + phase) * 7;
          ctx.fillStyle = sec;
          ctx.strokeStyle = "#0b0f17";
          ctx.lineWidth = 1.2;
          for (const dir of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(cx + dir * 6 * sc, cy - 2);
            ctx.lineTo(cx + dir * 21 * sc, cy - 8 + flap);
            ctx.lineTo(cx + dir * 18 * sc, cy + 5 + flap * 0.5);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
          drawBox(cx - 7 * sc, cy - 2 * sc, 14 * sc, 13 * sc, pri);
          if (unit.champId === "wildfire" || unit.champId === "blaze_breeze") {
            for (let b = 0; b < 4; b++) {
              const ang = now * 5e-3 + b * Math.PI / 2;
              drawBox(cx + Math.cos(ang) * 15 * sc - 2, cy + 2 + Math.sin(ang) * 5 - 4, 4, 10, "#f59e0b");
            }
          }
        } else if (arch === "quadruped") {
          const legSwing = walkOsc * 4;
          drawBox(cx - 12 * sc, cy + 6 * sc - legSwing * 0.4, 5 * sc, 8 * sc, sec);
          drawBox(cx + 7 * sc, cy + 6 * sc + legSwing * 0.4, 5 * sc, 8 * sc, sec);
          drawBox(cx - 13 * sc, cy - 3 * sc, 26 * sc, 12 * sc, pri);
          drawBox(cx - 9 * sc, cy + 7 * sc + legSwing * 0.4, 5 * sc, 8 * sc, pri);
          drawBox(cx + 4 * sc, cy + 7 * sc - legSwing * 0.4, 5 * sc, 8 * sc, pri);
        } else if (arch === "spider") {
          ctx.strokeStyle = sec;
          ctx.lineWidth = 2.5;
          for (let i = -1; i <= 1; i++) {
            const wigg = Math.sin(now * 0.025 + i * 1.4 + phase) * 3;
            ctx.beginPath();
            ctx.moveTo(cx - 6 * sc, cy + 3 + i * 3);
            ctx.lineTo(cx - 19 * sc, cy + i * 5 + wigg);
            ctx.moveTo(cx + 6 * sc, cy + 3 + i * 3);
            ctx.lineTo(cx + 19 * sc, cy + i * 5 - wigg);
            ctx.stroke();
          }
          drawBox(cx - 9 * sc, cy - 2 * sc, 18 * sc, 12 * sc, pri);
        } else if (arch === "slime") {
          const squash = isMoving || anim && anim.lungeT > 0 ? 1 + Math.sin(now * 0.02) * 0.14 : 1 + Math.sin(now * 6e-3 + phase) * 0.06;
          const sw = 26 * sc * squash;
          const sh = 24 * sc / squash;
          ctx.globalAlpha = 0.72;
          drawBox(cx - sw / 2, cy - sh / 2 + 2, sw, sh, pri);
          ctx.globalAlpha = 1;
        } else if (arch === "aquatic" || arch === "aquatic_large") {
          const tailWig = Math.sin(now * 0.018 + phase) * 5;
          ctx.fillStyle = sec;
          ctx.strokeStyle = "#0b0f17";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(cx, cy + 4);
          ctx.lineTo(cx - 16 * sc, cy + 10 + tailWig);
          ctx.lineTo(cx - 16 * sc, cy - 2 + tailWig);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          drawBox(cx - 10 * sc, cy - 2 * sc, 20 * sc, 12 * sc, pri);
        } else if (arch === "creeper") {
          const legSwing = walkOsc * 3;
          drawBox(cx - 8 * sc, cy + 7 * sc - legSwing * 0.5, 6 * sc, 7 * sc, sec);
          drawBox(cx + 2 * sc, cy + 7 * sc + legSwing * 0.5, 6 * sc, 7 * sc, sec);
          drawBox(cx - 7 * sc, cy - 4 * sc, 14 * sc, 14 * sc, pri);
        } else {
          const bodyW = arch === "golem" || arch === "boss" ? 19 * sc : 14 * sc;
          const bodyH = arch === "golem" || arch === "boss" ? 15 * sc : 13 * sc;
          const armW = arch === "golem" || arch === "boss" ? 6 * sc : 4.5 * sc;
          const legSwing = walkOsc * 3.5;
          drawBox(cx - bodyW * 0.42, cy + bodyH * 0.55 - legSwing * 0.4, bodyW * 0.36, 8 * sc, sec);
          drawBox(cx + bodyW * 0.06, cy + bodyH * 0.55 + legSwing * 0.4, bodyW * 0.36, 8 * sc, sec);
          ctx.save();
          ctx.translate(cx - bodyW * 0.58, cy - 2 * sc);
          ctx.rotate(-walkOsc * 0.35);
          drawBox(-armW / 2, 0, armW, 12 * sc, sec);
          if ((unit.itemIds || []).some((id) => SHIELD_ITEM_IDS.has(id))) {
            const shImg = getImg("/assets/items/shield.png");
            if (shImg) {
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(shImg, -9 * sc, 1, 13 * sc, 15 * sc);
            }
          }
          ctx.restore();
          drawBox(cx - bodyW / 2, cy - 4 * sc, bodyW, bodyH, pri);
          if (arch === "villager") {
            drawBox(cx - bodyW * 0.4, cy, bodyW * 0.8, 3.5 * sc, "#f5c451");
          } else if (arch === "boss") {
            drawBox(cx - bodyW * 0.35, cy - 1 * sc, bodyW * 0.7, 5 * sc, "#2dd4bf");
          }
          ctx.save();
          ctx.translate(cx + bodyW * 0.58, cy - 2 * sc);
          ctx.rotate(swing);
          drawBox(-armW / 2, 0, armW, 12 * sc, sec);
          const wepSrc = pickHeldWeaponSrc(unit, model);
          if (wepSrc) {
            const wepImg = getImg(wepSrc);
            if (wepImg) {
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(wepImg, -2, 3, 16 * sc, 16 * sc);
            }
          }
          ctx.restore();
        }
        const headImg = getImg(manifest.mobs?.[unit.champId]);
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = isEnemy ? "#3b1524" : "#112238";
        ctx.fillRect(hx - 1, hy - 1, headSz + 2, headSz + 2);
        if (headImg) {
          ctx.drawImage(headImg, hx, hy, headSz, headSz);
        } else {
          ctx.fillStyle = pri;
          ctx.fillRect(hx, hy, headSz, headSz);
        }
        if (anim && anim.hitFlashT > 0.15) {
          ctx.fillStyle = `rgba(255, 255, 255, ${anim.hitFlashT * 0.65})`;
          ctx.fillRect(hx, hy, headSz, headSz);
        }
        if (unit.stunned) {
          ctx.fillStyle = "rgba(10, 200, 185, 0.36)";
          ctx.fillRect(hx, hy, headSz, headSz);
          ctx.strokeStyle = "#f0e6d2";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(cx - 4, hy - 7);
          ctx.lineTo(cx + 4, hy - 7);
          ctx.moveTo(cx, hy - 11);
          ctx.lineTo(cx, hy - 3);
          ctx.stroke();
        }
        ctx.strokeStyle = costColor;
        ctx.lineWidth = unit.isAlphaWildlife ? 3 : unit.star >= 2 ? 2.2 : 1.5;
        ctx.strokeStyle = unit.isAlphaWildlife ? "#fbbf24" : ctx.strokeStyle;
        ctx.strokeRect(hx - 1, hy - 1, headSz + 2, headSz + 2);
        if (unit.isAlphaWildlife) {
          ctx.save();
          ctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(cx, cy - 2, 23 * sc, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        if (anim && anim.castT > 0) {
          ctx.strokeStyle = `rgba(250, 204, 21, ${anim.castT})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy - 4, (22 + (1 - anim.castT) * 14) * sc, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (unit.shield > 0) {
          ctx.strokeStyle = "rgba(226, 232, 240, 0.85)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy - 2, 21 * sc, Math.PI * 0.9, Math.PI * 2.1);
          ctx.stroke();
        }
        const items = unit.itemIds || [];
        if (items.length > 0) {
          const iconSize = 13;
          const gap = 2;
          const totalW = items.length * iconSize + (items.length - 1) * gap;
          const startX = cx - totalW / 2;
          const iy = hy - 17;
          for (let i = 0; i < items.length; i++) {
            const ix = startX + i * (iconSize + gap);
            const itMeta = manifest.items?.[items[i]];
            ctx.fillStyle = "#0b1019";
            ctx.fillRect(ix - 1, iy - 1, iconSize + 2, iconSize + 2);
            ctx.strokeStyle = itMeta?.glint ? "#c084fc" : "#f5c451";
            ctx.lineWidth = 1;
            ctx.strokeRect(ix - 1, iy - 1, iconSize + 2, iconSize + 2);
            const iImg = getImg(itMeta?.src);
            if (iImg) {
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(iImg, ix, iy, iconSize, iconSize);
            }
          }
        }
        const starY = items.length > 0 ? hy - 21 : hy - 6;
        ctx.fillStyle = unit.star >= 3 ? "#0ac8b9" : unit.star === 2 ? "#e8b030" : "#cdbe91";
        ctx.font = '700 11.5px "Be Vietnam Pro", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("\u2605".repeat(unit.star || 1), cx, starY);
        if (unit.isAlphaWildlife) {
          const alphaY = starY - 12;
          ctx.font = '700 9.5px "Be Vietnam Pro", sans-serif';
          ctx.lineWidth = 3;
          ctx.strokeStyle = "rgba(5, 11, 22, 0.95)";
          ctx.strokeText("\u0110\u1EA6U \u0110\xC0N", cx, alphaY);
          ctx.fillStyle = "#fbbf24";
          ctx.fillText("\u0110\u1EA6U \u0110\xC0N", cx, alphaY);
        }
        if (!unit.maxHp) {
          const label = (def?.displayName || unit.champId).slice(0, 14);
          ctx.font = '700 11.5px "Be Vietnam Pro", sans-serif';
          ctx.lineWidth = 3;
          ctx.strokeStyle = "rgba(5, 11, 22, 0.95)";
          ctx.strokeText(label, cx, py + 28);
          ctx.fillStyle = "#f0e6d2";
          ctx.fillText(label, cx, py + 28);
        }
        if (unit.maxHp) {
          const bw = Math.round(44 * Math.min(1.25, sc));
          const bx = cx - bw / 2;
          const by = py + 21;
          ctx.fillStyle = "#050b16";
          ctx.fillRect(bx - 1, by - 1, bw + 2, 10);
          ctx.strokeStyle = "#5b4420";
          ctx.lineWidth = 1;
          ctx.strokeRect(bx - 1, by - 1, bw + 2, 10);
          const hpFrac = Math.max(0, Math.min(1, unit.hp / unit.maxHp));
          const hpW = bw * hpFrac;
          if (hpW > 0) {
            ctx.fillStyle = isEnemy ? "#c0392b" : "#3fb86a";
            ctx.fillRect(bx, by, hpW, 5);
            ctx.fillStyle = "rgba(240, 230, 210, 0.36)";
            ctx.fillRect(bx, by, hpW, 1);
            ctx.fillStyle = "rgba(5, 11, 22, 0.55)";
            for (let seg = 11; seg < hpW; seg += 11) {
              ctx.fillRect(bx + seg, by, 1, 5);
            }
          }
          if (unit.shield > 0) {
            const shFrac = Math.min(1 - hpFrac, unit.shield / unit.maxHp);
            ctx.fillStyle = "#f0e6d2";
            ctx.fillRect(bx + hpW, by, bw * shFrac, 5);
          }
          if (unit.maxMana > 0) {
            ctx.fillStyle = "#0ac8b9";
            ctx.fillRect(bx, by + 6, bw * Math.max(0, Math.min(1, unit.mana / unit.maxMana)), 2.5);
          }
        }
        ctx.restore();
      }
      if (state?.phase === "CAROUSEL" && state.carousel) {
        const car = state.carousel;
        const angle = getCarouselAngle(car, dt);
        const myUnlocked = Boolean(car.myUnlocked && !car.myClaimed);
        const grad = ctx.createRadialGradient(CAROUSEL_CX, CAROUSEL_CY, 30, CAROUSEL_CX, CAROUSEL_CY, 340);
        grad.addColorStop(0, "#0f1e33");
        grad.addColorStop(0.65, "#0a1428");
        grad.addColorStop(1, "#050b16");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.save();
        ctx.strokeStyle = "rgba(160, 127, 60, 0.25)";
        ctx.lineWidth = 42;
        ctx.beginPath();
        ctx.arc(CAROUSEL_CX, CAROUSEL_CY, CAROUSEL_R, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = myUnlocked ? "rgba(10, 200, 185, 0.78)" : "rgba(200, 170, 110, 0.62)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(CAROUSEL_CX, CAROUSEL_CY, CAROUSEL_R + 28, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(200, 170, 110, 0.14)";
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 9; i++) {
          const sa = Math.PI * 2 / 9 * i + angle;
          ctx.beginPath();
          ctx.moveTo(CAROUSEL_CX + Math.cos(sa) * 96, CAROUSEL_CY + Math.sin(sa) * 96);
          ctx.lineTo(CAROUSEL_CX + Math.cos(sa) * (CAROUSEL_R - 28), CAROUSEL_CY + Math.sin(sa) * (CAROUSEL_R - 28));
          ctx.stroke();
        }
        ctx.fillStyle = "#091220";
        ctx.beginPath();
        ctx.arc(CAROUSEL_CX, CAROUSEL_CY, 96, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = car.myClaimed ? "#3fb86a" : myUnlocked ? "#0ac8b9" : "#c8aa6e";
        ctx.lineWidth = 3;
        if (!myUnlocked && !car.myClaimed) ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(CAROUSEL_CX, CAROUSEL_CY, 96, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        ctx.save();
        ctx.textAlign = "center";
        ctx.fillStyle = "#f0e6d2";
        ctx.font = '700 15px "Be Vietnam Pro", sans-serif';
        ctx.fillText(`V\xD2NG \u0110I CH\u1EE2 #${car.number}`, CAROUSEL_CX, CAROUSEL_CY - 28);
        ctx.fillStyle = "#cdbe91";
        ctx.font = '700 13px "Be Vietnam Pro", sans-serif';
        ctx.fillText(`V\xF2ng ${car.label || "1-1"} \xB7 C\xF2n ${Math.max(0, state.phaseSec ?? 0)}s`, CAROUSEL_CX, CAROUSEL_CY - 10);
        if (car.myClaimed) {
          ctx.fillStyle = "#3fb86a";
          ctx.font = '700 15px "Be Vietnam Pro", sans-serif';
          ctx.fillText("\u0110\xC3 CH\u1ECCN XONG", CAROUSEL_CX, CAROUSEL_CY + 16);
          ctx.fillStyle = "#cdbe91";
          ctx.font = '600 13px "Be Vietnam Pro", sans-serif';
          ctx.fillText("Ch\u1EDD ng\u01B0\u1EDDi ch\u01A1i kh\xE1c...", CAROUSEL_CX, CAROUSEL_CY + 34);
        } else if (car.myUnlocked) {
          const pulse = 0.78 + Math.sin(nowSec * 6) * 0.22;
          ctx.fillStyle = `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
          ctx.font = '700 15px "Be Vietnam Pro", sans-serif';
          ctx.fillText("\u0110\xC3 M\u1EDE KH\xD3A", CAROUSEL_CX, CAROUSEL_CY + 16);
          ctx.fillStyle = "#f1f5f9";
          ctx.font = '600 13px "Be Vietnam Pro", sans-serif';
          ctx.fillText("B\u1EA5m 1 t\u01B0\u1EDBng \u0111\u1EC3 nh\u1EADn", CAROUSEL_CX, CAROUSEL_CY + 34);
        } else {
          ctx.fillStyle = "#fbbf24";
          ctx.font = '700 16px "Be Vietnam Pro", sans-serif';
          ctx.fillText(`M\u1EDF sau ${(car.myWaitSec ?? 0).toFixed(1)}s`, CAROUSEL_CX, CAROUSEL_CY + 16);
          ctx.fillStyle = "#94a3b8";
          ctx.font = '600 12.5px "Be Vietnam Pro", sans-serif';
          ctx.fillText("R\xEA chu\u1ED9t / ch\u1EA1m \u0111\u1EC3 soi tr\u01B0\u1EDBc", CAROUSEL_CX, CAROUSEL_CY + 34);
        }
        ctx.restore();
        const drawEntries = (car.entries || []).map((e) => {
          const a = (e.baseAngle || 0) + angle;
          return {
            entry: e,
            px: CAROUSEL_CX + Math.cos(a) * CAROUSEL_R,
            py: CAROUSEL_CY + Math.sin(a) * CAROUSEL_R
          };
        }).sort((a, b) => a.py - b.py);
        for (const item of drawEntries) {
          const { entry, px, py } = item;
          const claimed = entry.claimedBySeat !== null && entry.claimedBySeat !== void 0 && entry.claimedBySeat >= 0;
          const def = byChamp?.[entry.champId];
          const itemDef = byItem?.[entry.itemId];
          const costColor = COST_COLORS[def?.cost] || "#8a9199";
          const isHovered = hoveredCarouselIdx === entry.index;
          ctx.save();
          if (claimed) ctx.globalAlpha = 0.26;
          ctx.fillStyle = isHovered && !claimed ? "rgba(10, 200, 185, 0.22)" : "rgba(9, 18, 32, 0.85)";
          ctx.beginPath();
          ctx.arc(px, py + 10, 29, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = isHovered && !claimed ? "#0ac8b9" : claimed ? "#5b4420" : costColor;
          ctx.lineWidth = isHovered ? 3 : 2;
          ctx.stroke();
          if (!claimed && myUnlocked) {
            const ringPulse = 31 + Math.sin(nowSec * 5 + entry.index) * 2.5;
            ctx.strokeStyle = "rgba(10, 200, 185, 0.5)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(px, py + 10, Math.max(1, ringPulse), 0, Math.PI * 2);
            ctx.stroke();
          }
          const fakeUnit = {
            id: `carousel_${entry.index}`,
            champId: entry.champId,
            star: 1,
            itemIds: entry.itemId ? [entry.itemId] : []
          };
          drawMobModel(px, py, fakeUnit, false, isHovered && !claimed, false, null);
          ctx.textAlign = "center";
          const itemLabel = (itemDef?.displayName || entry.itemId || "").slice(0, 14);
          ctx.fillStyle = "rgba(5, 11, 22, 0.9)";
          ctx.fillRect(px - 44, py + 31, 88, 15);
          ctx.strokeStyle = costColor;
          ctx.lineWidth = 1;
          ctx.strokeRect(px - 44, py + 31, 88, 15);
          ctx.fillStyle = costColor;
          ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
          ctx.fillText(`${def?.cost ?? 1}g \xB7 ${itemLabel}`, px, py + 42);
          if (claimed && entry.claimedByName) {
            ctx.globalAlpha = 0.95;
            ctx.fillStyle = "rgba(5, 11, 22, 0.92)";
            ctx.fillRect(px - 36, py - 8, 72, 16);
            ctx.fillStyle = "#3fb86a";
            ctx.font = '700 11.5px "Be Vietnam Pro", sans-serif';
            ctx.fillText(entry.claimedByName.slice(0, 10), px, py + 4);
          }
          ctx.restore();
        }
        ctx.save();
        ctx.fillStyle = "rgba(5, 11, 22, 0.85)";
        ctx.fillRect(14, 10, canvas.width - 28, 28);
        ctx.strokeStyle = "#a07f3c";
        ctx.strokeRect(14, 10, canvas.width - 28, 28);
        ctx.textAlign = "center";
        ctx.fillStyle = "#cdbe91";
        ctx.font = '600 13px "Be Vietnam Pro", sans-serif';
        ctx.fillText(
          "Th\u1EE9 t\u1EF1 m\u1EDF kh\xF3a: Ng\u01B0\u1EDDi m\xE1u th\u1EA5p \u0111i tr\u01B0\u1EDBc \xB7 Ch\u1ECDn t\u01B0\u1EDBng nh\u1EADn k\xE8m trang b\u1ECB tr\xEAn \u0111\u1EA7u",
          canvas.width / 2,
          28
        );
        ctx.restore();
        return;
      }
      const isOwnPlanning = Boolean(state && state.phase === "PLANNING" && state.self && state.self.scoutSeat === state.self.seatIndex);
      const draggingFrom = unitDrag && unitDrag.active ? unitDrag.fromLoc : null;
      const hoverDrop = unitDrag && unitDrag.active ? unitDrag.hoverLoc : null;
      const itemTargetId = itemDrag && itemDrag.active && itemDrag.targetUnit ? itemDrag.targetUnit.uid || itemDrag.targetUnit.id : null;
      for (let vr = 0; vr < 8; vr++) {
        for (let c = 0; c < 7; c++) {
          const { x: cx, y: cy } = hexCenter(vr, c);
          const isHomeHalf = vr >= 4;
          const boardRow = 7 - vr;
          const isDropHover = isHomeHalf && hoverDrop && hoverDrop.area === "board" && hoverDrop.row === boardRow && hoverDrop.col === c;
          const isDropHint = isHomeHalf && draggingFrom && !isDropHover;
          traceHexPath(cx, cy, HEX_RX - 2.5, HEX_RY - 2.5);
          ctx.fillStyle = isDropHover ? "rgba(56, 189, 248, 0.28)" : isHomeHalf ? (vr + c) % 2 === 0 ? "#182438" : "#131d2e" : (vr + c) % 2 === 0 ? "#221826" : "#1a131f";
          ctx.fill();
          ctx.strokeStyle = isDropHover ? "#38bdf8" : isDropHint ? "rgba(56, 189, 248, 0.55)" : isHomeHalf ? "#2c3f5d" : "#4a2b35";
          ctx.lineWidth = isDropHover ? 2.5 : 1.25;
          ctx.stroke();
        }
      }
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.32)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const divY = BOARD_Y + HEX_RY + 3.5 * HEX_ROW_H;
      const divAmp = HEX_RY * 0.25;
      for (let c = 0; c < 7; c++) {
        const xLeft = BOARD_X + c * HEX_W;
        const xMid = xLeft + HEX_RX;
        const xRight = xLeft + HEX_W;
        if (c === 0) ctx.moveTo(xLeft, divY + divAmp);
        ctx.lineTo(xMid, divY - divAmp);
        ctx.lineTo(xRight, divY + divAmp);
        if (c === 6) ctx.lineTo(xRight + HEX_RX, divY - divAmp);
      }
      ctx.stroke();
      ctx.restore();
      for (let i = 0; i < 9; i++) {
        const bx = BENCH_X + i * BENCH_W;
        const isDropHover = hoverDrop && hoverDrop.area === "bench" && hoverDrop.slot === i;
        const isDropHint = isOwnPlanning && draggingFrom && !isDropHover;
        ctx.fillStyle = isDropHover ? "rgba(56, 189, 248, 0.28)" : "#121b2b";
        ctx.fillRect(bx + 2, BENCH_Y, BENCH_W - 4, BENCH_H);
        ctx.strokeStyle = isDropHover ? "#38bdf8" : isDropHint ? "rgba(56, 189, 248, 0.55)" : "#2b3e5b";
        ctx.lineWidth = isDropHover ? 2.5 : 1.25;
        ctx.strokeRect(bx + 2, BENCH_Y, BENCH_W - 4, BENCH_H);
      }
      ctx.lineWidth = 1;
      if (state) {
        if (state.phase === "COMBAT" && state.combat) {
          const all = [
            ...state.combat.homeUnits.map((u) => ({ u, isEnemy: false })),
            ...state.combat.awayUnits.map((u) => ({ u, isEnemy: true }))
          ].filter((x) => x.u.alive);
          const drawList = [];
          for (const item of all) {
            const u = item.u;
            const a = getAnim(u.id, u.x, u.z);
            const lerp = Math.min(1, dt * 14);
            const dist = Math.hypot(u.x - a.rx, u.z - a.rz);
            a.moving = dist > 0.03;
            a.rx += (u.x - a.rx) * lerp;
            a.rz += (u.z - a.rz) * lerp;
            a.lungeT = Math.max(0, a.lungeT - dt / 0.18);
            a.castT = Math.max(0, a.castT - dt / 0.32);
            a.hitFlashT = Math.max(0, a.hitFlashT - dt / 0.16);
            a.shakeT = Math.max(0, a.shakeT - dt / 0.18);
            const pos = toScreen(a.rx, a.rz);
            emitAmbientItemParticles(pos.x, pos.y, u);
            drawList.push({ ...item, anim: a, px: pos.x, py: pos.y });
          }
          drawList.sort((a, b) => a.py - b.py);
          const combatById = new Map(all.map(({ u }) => [u.id, u]));
          for (const item of drawList) {
            const target = combatById.get(item.u.currentTargetId);
            if (!target || !item.u.alive) continue;
            const tp = toScreen(target.x, target.z);
            ctx.save();
            ctx.globalAlpha = item.u.stunned ? 0.12 : 0.24;
            ctx.strokeStyle = item.isEnemy ? "#fb7185" : "#38bdf8";
            ctx.lineWidth = 1.25;
            ctx.setLineDash([4, 5]);
            ctx.beginPath();
            ctx.moveTo(item.px, item.py - 9);
            ctx.lineTo(tp.x, tp.y - 9);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
          }
          for (const item of drawList) {
            drawMobModel(item.px, item.py, item.u, item.isEnemy, false, isPinned(item.u.champId), item.anim);
            if (itemTargetId && !item.isEnemy && (item.u.id || item.u.uid) === itemTargetId) {
              drawDropRing(item.px, item.py, "#fbbf24");
            }
          }
        } else if (state.viewArena?.board) {
          for (let r = 3; r >= 0; r--) {
            for (let c = 0; c < 7; c++) {
              const u = state.viewArena.board[r][c];
              if (!u) continue;
              const vr = 7 - r;
              const { x: px, y: py } = hexCenter(vr, c);
              const isDraggedSrc = draggingFrom?.area === "board" && draggingFrom.row === r && draggingFrom.col === c;
              if (isDraggedSrc) {
                ctx.save();
                ctx.globalAlpha = 0.28;
                drawMobModel(px, py, u, false, false, false, null);
                ctx.restore();
                continue;
              }
              const sel = selectedLoc?.area === "board" && selectedLoc.row === r && selectedLoc.col === c;
              const uKey = u.uid || u.id;
              const posTag = `${r}_${c}`;
              if (uKey) {
                const prevStar = knownStars.get(uKey);
                if (prevStar !== void 0 && u.star > prevStar) {
                  animEffects.push({ type: "ring", x: c + 0.5, z: r + 0.5, radius: 1.75, color: "#e8b030", bornAt: now, dur: 520 });
                  spawnParticles(px, py, "gold", 14, 58, { size: 4.5, life: 0.55, spread: 14 });
                }
                const prevPos = knownPos.get(uKey);
                if (prevPos !== void 0 && prevPos !== posTag) {
                  animEffects.push({ type: "ring", x: c + 0.5, z: r + 0.5, radius: 0.95, color: "#0ac8b9", bornAt: now, dur: 300 });
                  spawnParticles(px, py + 12, "gold", 7, 34, { size: 3, life: 0.35, spread: 16 });
                }
                knownStars.set(uKey, u.star || 1);
                knownPos.set(uKey, posTag);
              }
              drawMobModel(px, py, u, false, sel, isPinned(u.champId), null);
              if (itemTargetId && (u.uid || u.id) === itemTargetId) {
                drawDropRing(px, py, "#fbbf24");
              }
            }
          }
        }
        if (state.self && state.self.scoutSeat === state.self.seatIndex) {
          const combatUids = state.phase === "COMBAT" && state.combat ? new Set((state.combat.homeUnits || []).map((cu) => cu.id)) : null;
          for (let i = 0; i < 9; i++) {
            const u = state.self.bench[i];
            if (!u) continue;
            if (combatUids && combatUids.has(u.uid)) continue;
            const px = BENCH_X + i * BENCH_W + BENCH_W / 2;
            const py = BENCH_Y + BENCH_H / 2;
            const isDraggedSrc = draggingFrom?.area === "bench" && draggingFrom.slot === i;
            if (isDraggedSrc) {
              ctx.save();
              ctx.globalAlpha = 0.28;
              drawMobModel(px, py, u, false, false, false, null);
              ctx.restore();
              continue;
            }
            const sel = selectedLoc?.area === "bench" && selectedLoc.slot === i;
            drawMobModel(px, py, u, false, sel, isPinned(u.champId), null);
            if (itemTargetId && (u.uid || u.id) === itemTargetId) {
              drawDropRing(px, py, "#fbbf24");
            }
          }
        }
        if (unitDrag && unitDrag.active && unitDrag.unit) {
          ctx.save();
          ctx.translate(unitDrag.cx, unitDrag.cy);
          ctx.scale(1.12, 1.12);
          drawMobModel(0, 0, unitDrag.unit, false, true, false, null);
          ctx.restore();
        }
      }
      animEffects = animEffects.filter((e) => now - e.bornAt < (e.dur || 320));
      for (const e of animEffects) {
        const t = Math.max(0, Math.min(1, (now - e.bornAt) / (e.dur || 320)));
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - t);
        ctx.strokeStyle = e.color || "#38bdf8";
        ctx.fillStyle = e.color || "#38bdf8";
        if (e.type === "projectile") {
          const p1 = toScreen(e.x1, e.z1);
          const p2 = toScreen(e.x2, e.z2);
          const cx = p1.x + (p2.x - p1.x) * t;
          const cy = p1.y + (p2.y - p1.y) * t;
          ctx.shadowColor = e.color || "#38bdf8";
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
          ctx.fill();
          if (Math.random() < 0.45 && e.theme) {
            spawnParticles(cx, cy, e.theme, 1, 20, { size: 3, life: 0.22, spread: 4 });
          }
        } else if (e.type === "beam") {
          const p1 = toScreen(e.x1, e.z1);
          const p2 = toScreen(e.x2, e.z2);
          if (e.theme === "lightning") {
            drawLightningBolt(p1.x, p1.y, p2.x, p2.y, e.color);
          } else {
            ctx.lineWidth = Math.max(0.5, 4.5 * (1 - t * 0.5));
            ctx.shadowColor = e.color || "#c084fc";
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        } else if (e.type === "allyBeam") {
          const p1 = toScreen(e.x1, e.z1);
          const p2 = toScreen(e.x2, e.z2);
          ctx.setLineDash([5, 4]);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (e.type === "slashArc") {
          ctx.lineWidth = Math.max(0.5, 4 * (1 - t * 0.5));
          ctx.shadowColor = e.color || "#fde047";
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(e.x, e.y, Math.max(0.5, 18 + t * 8), e.angle - 0.85, e.angle + 0.85);
          ctx.stroke();
        } else if (e.type === "ring") {
          const pc = toScreen(e.x, e.z);
          ctx.lineWidth = e.theme === "sonic" ? 4 : 3;
          ctx.beginPath();
          ctx.arc(pc.x, pc.y, Math.max(0.5, (e.radius || 1.5) * TILE_W * t), 0, Math.PI * 2);
          ctx.stroke();
          if (e.theme === "sonic" && t > 0.25) {
            ctx.beginPath();
            ctx.arc(pc.x, pc.y, Math.max(0.5, (e.radius || 1.5) * TILE_W * (t - 0.25)), 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (e.type === "castTrail") {
          const p1 = toScreen(e.x1, e.z1);
          const p2 = toScreen(e.x2, e.z2);
          ctx.lineWidth = Math.max(1, 8 * (1 - t));
          ctx.shadowColor = e.color;
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        } else if (e.type === "castGlyph") {
          const pc = toScreen(e.x, e.z);
          const radius = 18 + t * 26;
          ctx.translate(pc.x, pc.y);
          ctx.rotate(t * (e.style === "spiral" ? 4 : 1));
          ctx.lineWidth = Math.max(1, 4 * (1 - t));
          ctx.shadowColor = e.color;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          if (e.style === "cross") {
            ctx.moveTo(-radius, 0);
            ctx.lineTo(radius, 0);
            ctx.moveTo(0, -radius);
            ctx.lineTo(0, radius);
          } else if (e.style === "meteor") {
            ctx.moveTo(-radius, -radius * 0.35);
            ctx.lineTo(radius * 0.35, radius);
            ctx.moveTo(radius * 0.1, -radius);
            ctx.lineTo(radius, radius * 0.1);
          } else {
            ctx.arc(0, 0, radius, -Math.PI * 0.8, Math.PI * 0.8);
          }
          ctx.stroke();
        } else if (e.type === "knockup") {
          const p1 = toScreen(e.x1, e.z1);
          const p2 = toScreen(e.x2, e.z2);
          ctx.lineWidth = Math.max(1, 5 * (1 - t));
          ctx.shadowColor = e.color || "#eab308";
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.quadraticCurveTo((p1.x + p2.x) / 2, Math.min(p1.y, p2.y) - 34, p2.x, p2.y);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(p2.x, p2.y + 10, Math.max(2, 18 * (1 - t)), 0, Math.PI * 2);
          ctx.stroke();
        } else if (e.type === "illusionClones") {
          const pc = toScreen(e.x, e.z);
          const count = Math.min(8, e.count || 4);
          ctx.strokeStyle = e.color || "#c084fc";
          ctx.fillStyle = e.color || "#c084fc";
          ctx.shadowColor = e.color || "#c084fc";
          ctx.shadowBlur = 12;
          for (let i = 0; i < count; i++) {
            const a = Math.PI * 2 * i / count + t * 0.8;
            const r = 22 + i % 2 * 8;
            const cx = pc.x + Math.cos(a) * r;
            const cy = pc.y + Math.sin(a) * r * 0.55 - 8;
            ctx.globalAlpha = Math.max(0, (1 - t) * 0.6);
            ctx.beginPath();
            ctx.arc(cx, cy, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(cx, cy + 9, 10, Math.PI, Math.PI * 2);
            ctx.stroke();
          }
        } else if (e.type === "skillFx") {
          const p1 = toScreen(e.x1, e.z1);
          const p2 = toScreen(e.x2 ?? e.x1, e.z2 ?? e.z1);
          const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
          ctx.shadowColor = e.color || "#f5c451";
          ctx.shadowBlur = 10;
          if (e.fx === "pillager") {
            const bx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.45);
            const by = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.45);
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 4 * (1 - t * 0.5);
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(bx, by);
            ctx.stroke();
            ctx.translate(bx, by);
            ctx.rotate(ang);
            ctx.fillStyle = "#fef08a";
            ctx.beginPath();
            ctx.moveTo(12, 0);
            ctx.lineTo(-6, -6);
            ctx.lineTo(-2, 0);
            ctx.lineTo(-6, 6);
            ctx.closePath();
            ctx.fill();
          } else if (e.fx === "zombie") {
            ctx.strokeStyle = "#fb7185";
            ctx.lineWidth = 2.5;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.moveTo(p2.x, p2.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
            ctx.setLineDash([]);
            const snap = Math.sin(Math.min(1, t * 1.3) * Math.PI);
            const gap = 16 * (1 - snap * 0.8);
            ctx.fillStyle = "#fda4af";
            for (const tx of [-9, -3, 3, 9]) {
              ctx.beginPath();
              ctx.moveTo(p2.x + tx - 3, p2.y - gap);
              ctx.lineTo(p2.x + tx + 3, p2.y - gap);
              ctx.lineTo(p2.x + tx, p2.y - gap + 8);
              ctx.closePath();
              ctx.fill();
              ctx.beginPath();
              ctx.moveTo(p2.x + tx - 3, p2.y + gap);
              ctx.lineTo(p2.x + tx + 3, p2.y + gap);
              ctx.lineTo(p2.x + tx, p2.y + gap - 8);
              ctx.closePath();
              ctx.fill();
            }
          } else if (e.fx === "skeleton") {
            for (let k = 0; k < 4; k++) {
              const a = t * Math.PI * 2.5 + k * Math.PI / 2;
              const rx = p1.x + Math.cos(a) * 24;
              const ry = p1.y + Math.sin(a) * 14 - 4;
              ctx.save();
              ctx.translate(rx, ry);
              ctx.rotate(a + Math.PI / 2);
              ctx.fillStyle = "#f8fafc";
              ctx.fillRect(-7, -2.5, 14, 5);
              ctx.fillStyle = "#fbbf24";
              ctx.fillRect(-2, -2.5, 4, 5);
              ctx.restore();
            }
          } else if (e.fx === "husk") {
            ctx.lineWidth = 3;
            for (let s = 0; s < 3; s++) {
              const a0 = t * 6 + s * 2.1;
              ctx.strokeStyle = s === 2 ? "#4ade80" : "#eab308";
              ctx.beginPath();
              ctx.arc(p1.x, p1.y, 14 + t * 34 - s * 4, a0, a0 + Math.PI * 0.9);
              ctx.stroke();
            }
          } else if (e.fx === "pig") {
            const r = 18 + t * 8;
            ctx.strokeStyle = "#fbbf24";
            ctx.fillStyle = "rgba(249, 168, 212, 0.35)";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const a = Math.PI / 3 * k - Math.PI / 6;
              const hx = p1.x + Math.cos(a) * r, hy = p1.y - 4 + Math.sin(a) * r * 0.78;
              if (k === 0) ctx.moveTo(hx, hy);
              else ctx.lineTo(hx, hy);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (e.fx === "parrot") {
            const mx = p1.x + (p2.x - p1.x) * t;
            const my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 14;
            ctx.font = '700 16px "Be Vietnam Pro", sans-serif';
            ctx.textAlign = "center";
            ctx.fillStyle = "#f472b6";
            ctx.fillText("\u266A", mx - 6, my - 2);
            ctx.fillStyle = "#38bdf8";
            ctx.fillText("\u266B", mx + 7, my + 6);
          } else if (e.fx === "endermite") {
            const r = 20 * (1 - Math.abs(t - 0.5));
            ctx.fillStyle = "rgba(168, 85, 247, 0.35)";
            ctx.strokeStyle = "#e879f9";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(p2.x, p2.y - 4, 20, Math.max(2, r * 0.7), 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#fde047";
            ctx.beginPath();
            ctx.arc(p2.x, p2.y - 4, 4, 0, Math.PI * 2);
            ctx.fill();
          } else if (e.fx === "silverfish") {
            for (let k = 0; k < 5; k++) {
              const a = Math.PI * 2 * k / 5 + t * 2;
              const dist = (1 - t) * 28;
              const sx = p2.x + Math.cos(a) * dist, sy = p2.y + Math.sin(a) * dist * 0.7;
              ctx.fillStyle = k % 2 === 0 ? "#cbd5e1" : "#94a3b8";
              ctx.beginPath();
              ctx.arc(sx, sy, 4, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (e.fx === "farmer") {
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y - 4, 24, ang - 1.2 + t, ang + 0.5 + t);
            ctx.stroke();
            ctx.fillStyle = "#4ade80";
            ctx.fillRect(p1.x - 7, p1.y - 18 - t * 14, 14, 3);
            ctx.fillRect(p1.x - 1.5, p1.y - 23.5 - t * 14, 3, 14);
          } else if (e.fx === "toolsmith") {
            ctx.save();
            ctx.translate(p2.x, p2.y - 6);
            ctx.rotate(ang - 1.1 + t * 2.2);
            ctx.strokeStyle = "#b45309";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(0, 12);
            ctx.lineTo(0, -14);
            ctx.stroke();
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(0, -10, 11, Math.PI * 1.15, Math.PI * 1.85);
            ctx.stroke();
            ctx.restore();
          } else if (e.fx === "tadpole") {
            const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.3);
            const my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.3) + Math.sin(t * 14) * 5;
            ctx.fillStyle = "#38bdf8";
            ctx.beginPath();
            ctx.arc(mx, my, 6, 0, Math.PI * 2);
            ctx.fill();
            if (t > 0.5) {
              ctx.strokeStyle = "#0ea5e9";
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.arc(p2.x, p2.y, (t - 0.5) * 44, 0, Math.PI * 2);
              ctx.stroke();
            }
          } else if (e.fx === "creeper_fuse" || e.fx === "creeper_1") {
            const rad = e.fx === "creeper_1" ? 56 * t : 26 * t;
            ctx.strokeStyle = t % 0.25 < 0.12 ? "#ffffff" : "#4ade80";
            ctx.lineWidth = e.fx === "creeper_1" ? 4.5 : 2.5;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, Math.max(2, rad), 0, Math.PI * 2);
            ctx.stroke();
            if (e.fx === "creeper_1") {
              ctx.fillStyle = "rgba(34, 197, 94, 0.25)";
              ctx.fill();
            }
          } else if (e.fx === "cow_prep" || e.fx === "cow") {
            ctx.strokeStyle = "#f8fafc";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y - 2, 16 + t * 14, 0, Math.PI * 2);
            ctx.stroke();
            if (e.fx === "cow") {
              ctx.fillStyle = "#ffffff";
              for (let k = -1; k <= 1; k++) {
                ctx.beginPath();
                ctx.arc(p1.x + k * 9, p1.y - 12 - t * 16, 3.5, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          } else if (e.fx === "chicken") {
            for (let k = 0; k < 6; k++) {
              const a = t * 6 + Math.PI * 2 * k / 6;
              const fx = p1.x + Math.cos(a) * (14 + t * 18);
              const fy = p1.y - 4 + Math.sin(a) * (10 + t * 12);
              ctx.save();
              ctx.translate(fx, fy);
              ctx.rotate(a);
              ctx.fillStyle = k % 2 === 0 ? "#ffffff" : "#fde047";
              ctx.beginPath();
              ctx.ellipse(0, 0, 5.5, 2.2, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          } else if (e.fx === "sheep_wool" || e.fx === "sheep") {
            if (e.fx === "sheep_wool") {
              ctx.strokeStyle = "#f8fafc";
              ctx.fillStyle = "rgba(248, 250, 252, 0.28)";
              ctx.lineWidth = 2;
              for (let k = 0; k < 5; k++) {
                const a = Math.PI * 2 * k / 5 + t;
                ctx.beginPath();
                ctx.arc(p2.x + Math.cos(a) * 11, p2.y - 4 + Math.sin(a) * 8, 8, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
              }
            } else {
              const mx = p1.x + (p2.x - p1.x) * t, my = p1.y + (p2.y - p1.y) * t;
              ctx.fillStyle = "#fef08a";
              ctx.beginPath();
              ctx.arc(mx, my, 8, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (e.fx === "cod") {
            ctx.save();
            ctx.translate(p2.x, p2.y - 4);
            ctx.rotate(ang);
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(0, 0, 22, -1.2 + t * 0.6, 1.2 + t * 0.6);
            ctx.stroke();
            ctx.strokeStyle = "#bae6fd";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(-4, 0, 15, -1 + t * 0.8, 1 + t * 0.8);
            ctx.stroke();
            ctx.restore();
          } else if (e.fx === "salmon") {
            const perpX = -Math.sin(ang), perpY = Math.cos(ang);
            for (let k = -1.5; k <= 1.5; k += 1) {
              const offX = perpX * k * 4.5, offY = perpY * k * 4.5;
              ctx.strokeStyle = k === -0.5 || k === 0.5 ? "#bae6fd" : "#0ea5e9";
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(p1.x + offX, p1.y + offY);
              ctx.lineTo(p2.x + offX, p2.y + offY);
              ctx.stroke();
            }
          } else if (e.fx === "glare") {
            for (let k = -1; k <= 1; k++) {
              const kt = Math.max(0, Math.min(1, t * 1.3 - (k + 1) * 0.1));
              const gx = p1.x + (p2.x - p1.x) * kt + k * 7 * (1 - kt);
              const gy = p1.y + (p2.y - p1.y) * kt - Math.sin(kt * Math.PI) * 16;
              ctx.fillStyle = "#bef264";
              ctx.fillRect(gx - 6, gy - 1.5, 12, 3);
              ctx.fillRect(gx - 1.5, gy - 6, 3, 12);
            }
          } else if (e.fx === "moobloom" || e.fx === "moobloom_hit") {
            const center = e.fx === "moobloom_hit" ? p2 : p1;
            const rad = 10 + t * 18;
            ctx.fillStyle = "#fde047";
            ctx.strokeStyle = "#4ade80";
            ctx.lineWidth = 1.5;
            for (let k = 0; k < 5; k++) {
              const a = Math.PI * 2 * k / 5 + t * 1.5;
              ctx.beginPath();
              ctx.ellipse(center.x + Math.cos(a) * rad * 0.55, center.y - 4 + Math.sin(a) * rad * 0.45, 6, 3.5, a, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }
          } else if (e.fx === "ant") {
            ctx.strokeStyle = "#84cc16";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y - 2, 16, 0, Math.PI * 2);
            ctx.stroke();
            const pinch = Math.sin(t * Math.PI) * 0.7;
            ctx.strokeStyle = "#bef264";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y - 4, 15, Math.PI * 0.65 + pinch, Math.PI * 1.15);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(p2.x, p2.y - 4, 15, -Math.PI * 0.15, Math.PI * 0.35 - pinch);
            ctx.stroke();
          } else if (e.fx === "duck") {
            ctx.lineWidth = 2.8;
            for (let k = 0; k < 3; k++) {
              const rt = Math.max(0, t - k * 0.18);
              if (rt <= 0) continue;
              ctx.strokeStyle = k === 1 ? "#38bdf8" : "#2dd4bf";
              ctx.beginPath();
              ctx.arc(p2.x, p2.y, rt * 38, 0, Math.PI * 2);
              ctx.stroke();
            }
          } else if (e.fx === "rat") {
            ctx.fillStyle = "rgba(74, 222, 128, 0.32)";
            ctx.beginPath();
            ctx.arc(p1.x, p1.y - 4, 14 * (1 - t * 0.5), 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#fb7185";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(p2.x - 14, p2.y - 14);
            ctx.lineTo(p2.x + 14, p2.y + 8);
            ctx.stroke();
            ctx.strokeStyle = "#4ade80";
            ctx.beginPath();
            ctx.moveTo(p2.x + 14, p2.y - 14);
            ctx.lineTo(p2.x - 14, p2.y + 8);
            ctx.stroke();
          } else if (e.fx === "vindicator") {
            ctx.strokeStyle = "#fb7185";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y - 4, 18 + t * 14, 0, Math.PI * 2);
            ctx.stroke();
            ctx.save();
            ctx.translate(p1.x, p1.y - 14);
            ctx.rotate(t * Math.PI * 4);
            ctx.fillStyle = "#e2e8f0";
            ctx.fillRect(-10, -4, 20, 8);
            ctx.fillStyle = "#78350f";
            ctx.fillRect(-1.5, -10, 3, 20);
            ctx.restore();
          } else if (e.fx === "witch") {
            const mx = p1.x + (p2.x - p1.x) * t;
            const my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 28;
            ctx.fillStyle = "#84cc16";
            ctx.strokeStyle = "#c084fc";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(mx, my, 6.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            if (t > 0.72) {
              ctx.strokeStyle = "#a3e635";
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.arc(p2.x, p2.y, (t - 0.72) * 85, 0, Math.PI * 2);
              ctx.stroke();
            }
          } else if (e.fx === "drowned") {
            const curX = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.4);
            const curY = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.4);
            ctx.save();
            ctx.translate(curX, curY);
            ctx.rotate(ang);
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-18, 0);
            ctx.lineTo(12, 0);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(4, -7);
            ctx.lineTo(14, -7);
            ctx.moveTo(4, 7);
            ctx.lineTo(14, 7);
            ctx.moveTo(4, -7);
            ctx.lineTo(4, 7);
            ctx.stroke();
            ctx.restore();
          } else if (e.fx === "stray") {
            const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.35);
            const my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.35);
            ctx.strokeStyle = "#67e8f9";
            ctx.lineWidth = 2.5;
            for (let k = 0; k < 3; k++) {
              const a = Math.PI / 3 * k + t * 2;
              ctx.beginPath();
              ctx.moveTo(mx - Math.cos(a) * 8, my - Math.sin(a) * 8);
              ctx.lineTo(mx + Math.cos(a) * 8, my + Math.sin(a) * 8);
              ctx.stroke();
            }
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, t * 34, 0, Math.PI * 2);
            ctx.stroke();
          } else if (e.fx === "piglin") {
            const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.5);
            const my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.5);
            ctx.strokeStyle = "#f97316";
            ctx.lineWidth = 4.5;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(mx, my);
            ctx.stroke();
            ctx.fillStyle = "#fde047";
            ctx.beginPath();
            ctx.arc(mx, my, 5, 0, Math.PI * 2);
            ctx.fill();
          } else if (e.fx === "zombified_piglin") {
            const mx = p1.x + (p2.x - p1.x) * t;
            const my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 12;
            ctx.save();
            ctx.translate(mx, my);
            ctx.rotate(t * Math.PI * 6);
            ctx.fillStyle = "#fbbf24";
            ctx.fillRect(-10, -2.5, 20, 5);
            ctx.fillStyle = "#78350f";
            ctx.fillRect(-10, -5, 4, 10);
            ctx.restore();
          } else if (e.fx === "bat") {
            ctx.strokeStyle = "#2dd4bf";
            ctx.lineWidth = 3;
            for (let k = 0; k < 3; k++) {
              const frac = Math.max(0.15, Math.min(1, t * 1.15 - k * 0.16));
              const ax = p1.x + (p2.x - p1.x) * frac, ay = p1.y + (p2.y - p1.y) * frac;
              ctx.beginPath();
              ctx.arc(ax, ay, 10 + k * 6, ang - 0.9, ang + 0.9);
              ctx.stroke();
            }
          } else if (e.fx === "copper_golem") {
            drawLightningBolt(p1.x, p1.y, p2.x, p2.y, "#f59e0b");
            ctx.strokeStyle = "#2dd4bf";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, 16 * t, 0, Math.PI * 2);
            ctx.stroke();
          } else if (e.fx === "creeper_2") {
            for (let k = 0; k < 3; k++) {
              const a = t * 5 + Math.PI * 2 * k / 3;
              ctx.fillStyle = k === 0 ? "#ef4444" : "#22c55e";
              ctx.beginPath();
              ctx.arc(p1.x + Math.cos(a) * 20, p1.y - 4 + Math.sin(a) * 13, 5, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (e.fx === "wolf" || e.fx === "wolf_howl") {
            ctx.strokeStyle = "#fb7185";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(p2.x - 10, p2.y - 12);
            ctx.lineTo(p2.x + 8, p2.y + 8);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(p2.x - 2, p2.y - 14);
            ctx.lineTo(p2.x + 14, p2.y + 4);
            ctx.stroke();
            if (e.fx === "wolf_howl") {
              ctx.strokeStyle = "#fda4af";
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(p1.x, p1.y, t * 48, 0, Math.PI * 2);
              ctx.stroke();
            }
          } else if (e.fx === "ocelot") {
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 3;
            for (let k = -1; k <= 2; k++) {
              ctx.beginPath();
              ctx.arc(p1.x, p1.y - 4, 20 + k * 3, ang - 0.6, ang + 0.6);
              ctx.stroke();
            }
          } else if (e.fx === "rabbit") {
            const mx = p1.x + (p2.x - p1.x) * t, my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 10;
            ctx.save();
            ctx.translate(mx, my);
            ctx.rotate(t * Math.PI * 5);
            ctx.fillStyle = "#f97316";
            ctx.beginPath();
            ctx.moveTo(9, 0);
            ctx.lineTo(-6, -4);
            ctx.lineTo(-6, 4);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = "#4ade80";
            ctx.fillRect(-10, -2.5, 5, 5);
            ctx.restore();
          } else if (e.fx === "armadillo") {
            ctx.strokeStyle = "#eab308";
            ctx.fillStyle = "rgba(234, 179, 8, 0.25)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y - 2, 18, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(p1.x, p1.y - 2, 11, -Math.PI * 0.2, Math.PI * 1.2);
            ctx.stroke();
          } else if (e.fx === "tropical_fish") {
            const cols = ["#f472b6", "#fb923c", "#38bdf8"];
            for (let k = 0; k < 3; k++) {
              const bt = Math.max(0, Math.min(1, t * 1.25 - k * 0.14));
              ctx.fillStyle = cols[k];
              ctx.beginPath();
              ctx.arc(p1.x + (p2.x - p1.x) * bt, p1.y + (p2.y - p1.y) * bt - Math.sin(bt * Math.PI) * 12, 4.5, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (e.fx === "squid") {
            ctx.fillStyle = "rgba(88, 28, 135, 0.65)";
            ctx.strokeStyle = "#c084fc";
            ctx.lineWidth = 2;
            for (let k = 0; k < 5; k++) {
              const a = Math.PI * 2 * k / 5;
              ctx.beginPath();
              ctx.arc(p2.x + Math.cos(a) * t * 18, p2.y + Math.sin(a) * t * 12, 5.5, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (e.fx === "spider") {
            const r = 36 * Math.min(1, t * 1.4);
            ctx.strokeStyle = "#e2e8f0";
            ctx.lineWidth = 1.8;
            for (let k = 0; k < 6; k++) {
              const a = Math.PI * k / 3;
              ctx.beginPath();
              ctx.moveTo(p2.x, p2.y);
              ctx.lineTo(p2.x + Math.cos(a) * r, p2.y + Math.sin(a) * r * 0.72);
              ctx.stroke();
            }
            ctx.beginPath();
            ctx.ellipse(p2.x, p2.y, r * 0.6, r * 0.43, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(p2.x, p2.y, r, r * 0.72, 0, 0, Math.PI * 2);
            ctx.stroke();
          } else if (e.fx === "cleric") {
            ctx.fillStyle = "rgba(254, 240, 138, 0.35)";
            ctx.fillRect(p2.x - 10, p2.y - 68 * (1 - t * 0.3), 20, 68);
            ctx.strokeStyle = "#fef08a";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, 18 * t, 0, Math.PI * 2);
            ctx.stroke();
          } else if (e.fx === "armorer") {
            ctx.fillStyle = "#fbbf24";
            ctx.fillRect(p1.x - 16, p1.y - 10, 6, 14);
            ctx.fillRect(p1.x + 10, p1.y - 10, 6, 14);
            ctx.strokeStyle = "#f59e0b";
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, 20 * t, 0, Math.PI * 2);
            ctx.stroke();
          } else if (e.fx === "pufferfish") {
            const r = 14 + t * 32;
            ctx.strokeStyle = "#4ade80";
            ctx.lineWidth = 3;
            for (let k = 0; k < 8; k++) {
              const a = Math.PI * k / 4;
              ctx.beginPath();
              ctx.moveTo(p1.x + Math.cos(a) * 10, p1.y + Math.sin(a) * 8);
              ctx.lineTo(p1.x + Math.cos(a) * r, p1.y + Math.sin(a) * r * 0.78);
              ctx.stroke();
            }
          } else if (e.fx === "mooshroom") {
            ctx.strokeStyle = "#fb7185";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y - 2, 16 + t * 22, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "#ef4444";
            ctx.beginPath();
            ctx.arc(p1.x, p1.y - 14 - t * 12, 8, Math.PI, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(p1.x - 2, p1.y - 14 - t * 12, 4, 6);
          } else if (e.fx === "tuff_golem") {
            ctx.strokeStyle = "#94a3b8";
            ctx.lineWidth = 4;
            ctx.strokeRect(p2.x - 15, p2.y - 10, 30, 18);
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          } else if (e.fx === "penguin") {
            ctx.strokeStyle = "#67e8f9";
            ctx.lineWidth = 7 * (1 - t);
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
            ctx.strokeStyle = "#bae6fd";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, t * 34, 0, Math.PI * 2);
            ctx.stroke();
          } else if (e.fx === "rascal") {
            ctx.strokeStyle = "#f5c451";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y - 4, 18, ang - 1.1, ang + 1.1);
            ctx.stroke();
            ctx.fillStyle = "#4ade80";
            ctx.beginPath();
            ctx.arc(p1.x, p1.y - 14 - t * 14, 4, 0, Math.PI * 2);
            ctx.fill();
          } else if (e.fx === "boar") {
            ctx.strokeStyle = "#f8fafc";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(p1.x - 10, p1.y, 18, -Math.PI * 0.7, Math.PI * 0.1);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(p1.x + 10, p1.y, 18, Math.PI * 0.9, Math.PI * 1.7);
            ctx.stroke();
            ctx.strokeStyle = "#fb7185";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, t * 44, 0, Math.PI * 2);
            ctx.stroke();
          } else if (e.fx === "crab" || e.fx === "crab_slam") {
            ctx.strokeStyle = e.fx === "crab_slam" ? "#f97316" : "#38bdf8";
            ctx.lineWidth = e.fx === "crab_slam" ? 4.5 : 3;
            const tgt = e.fx === "crab_slam" ? p2 : p1;
            ctx.beginPath();
            ctx.arc(tgt.x, tgt.y - 4, 18, Math.PI * 0.55, Math.PI * 1.25);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(tgt.x, tgt.y - 4, 18, -Math.PI * 0.25, Math.PI * 0.45);
            ctx.stroke();
          } else if (e.fx === "firefly") {
            for (let k = 0; k < 5; k++) {
              const ft = (t + k * 0.2) % 1;
              const fx = p1.x + (p2.x - p1.x) * ft + Math.sin(ft * 12 + k) * 9;
              const fy = p1.y + (p2.y - p1.y) * ft + Math.cos(ft * 10 + k) * 7 - 6;
              ctx.fillStyle = k % 2 === 0 ? "#fef08a" : "#4ade80";
              ctx.beginPath();
              ctx.arc(fx, fy, 3.8, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (e.fx === "jellyfish_ad" || e.fx === "jellyfish_ap") {
            if (e.fx === "jellyfish_ad") {
              ctx.strokeStyle = "#67e8f9";
              ctx.lineWidth = 3.5;
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.quadraticCurveTo((p1.x + p2.x) / 2, p1.y - 24, p2.x, p2.y);
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(p2.x, p2.y, t * 32, 0, Math.PI * 2);
              ctx.stroke();
            } else {
              ctx.fillStyle = "rgba(56, 189, 248, 0.45)";
              ctx.strokeStyle = "#c084fc";
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.arc(p2.x, p2.y - 10, 14, Math.PI, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              for (const tx of [-8, 0, 8]) {
                ctx.beginPath();
                ctx.moveTo(p2.x + tx, p2.y - 10);
                ctx.lineTo(p2.x + tx + Math.sin(t * 10 + tx) * 4, p2.y + 8);
                ctx.stroke();
              }
            }
          } else if (e.fx === "longn") {
            const ax = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.6);
            const ay = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.6);
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(ax - Math.cos(ang) * 18, ay - Math.sin(ang) * 18);
            ctx.lineTo(ax, ay);
            ctx.stroke();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(ax, ay, 3, 0, Math.PI * 2);
            ctx.fill();
          } else if (e.fx === "evoker") {
            for (let k = 1; k <= 5; k++) {
              const kt = k / 5;
              const fx = p1.x + (p2.x - p1.x) * kt, fy = p1.y + (p2.y - p1.y) * kt;
              const appear = Math.max(0, Math.min(1, (t * 1.5 - kt * 0.45) * 3));
              if (appear <= 0) continue;
              ctx.fillStyle = "#e2e8f0";
              ctx.strokeStyle = "#c084fc";
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(fx - 5, fy);
              ctx.lineTo(fx, fy - 18 * appear);
              ctx.lineTo(fx + 5, fy);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            }
          } else if (e.fx === "bogged") {
            const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.5), my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.5);
            ctx.strokeStyle = "#4ade80";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(mx, my);
            ctx.stroke();
            ctx.fillStyle = "rgba(74, 222, 128, 0.35)";
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, 18 * t, 0, Math.PI * 2);
            ctx.fill();
          } else if (e.fx === "parched") {
            const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.5), my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.5);
            ctx.strokeStyle = "#eab308";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(mx, my);
            ctx.stroke();
            ctx.fillStyle = "rgba(234, 179, 8, 0.45)";
            ctx.fillRect(p2.x - 10, p2.y - 38 * Math.sin(t * Math.PI), 20, 38 * Math.sin(t * Math.PI));
          } else if (e.fx === "hoglin") {
            ctx.strokeStyle = "#f97316";
            ctx.lineWidth = 3;
            for (let k = 0; k < 3; k++) {
              const a = t * 5 + Math.PI * 2 * k / 3;
              ctx.beginPath();
              ctx.arc(p1.x, p1.y - 2, 18 + k * 4, a, a + 1.2);
              ctx.stroke();
            }
          } else if (e.fx === "bee") {
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 3;
            for (let k = -1; k <= 1; k++) {
              const a = ang + k * 0.35;
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p1.x + Math.cos(a) * 44 * Math.min(1, t * 1.4), p1.y + Math.sin(a) * 44 * Math.min(1, t * 1.4));
              ctx.stroke();
            }
          } else if (e.fx === "phantom") {
            ctx.strokeStyle = "#818cf8";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(p2.x - 12, p2.y - 8, 20, -Math.PI * 0.85, Math.PI * 0.15);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(p2.x + 12, p2.y - 8, 20, Math.PI * 0.85, Math.PI * 1.85);
            ctx.stroke();
          } else if (e.fx === "shulker") {
            const mx = p1.x + (p2.x - p1.x) * t, my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 18;
            ctx.save();
            ctx.translate(mx, my);
            ctx.rotate(t * Math.PI * 4);
            ctx.fillStyle = "#c084fc";
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.5;
            ctx.fillRect(-5, -5, 10, 10);
            ctx.strokeRect(-5, -5, 10, 10);
            ctx.restore();
          } else if (e.fx === "guardian") {
            ctx.strokeStyle = t < 0.5 ? "#2dd4bf" : "#f59e0b";
            ctx.lineWidth = 3.5 + Math.sin(t * 18) * 1.5;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y - 6);
            ctx.lineTo(p2.x, p2.y - 4);
            ctx.stroke();
            ctx.strokeRect(p2.x - 10, p2.y - 14, 20, 20);
          } else if (e.fx === "wither_skeleton" || e.fx === "wither_skeleton_4") {
            const isFour = e.fx === "wither_skeleton_4";
            for (let k = 0; k < (isFour ? 4 : 3); k++) {
              const a = t * 5 + Math.PI * 2 * k / (isFour ? 4 : 3);
              const sx = p1.x + Math.cos(a) * 23, sy = p1.y - 4 + Math.sin(a) * 15;
              ctx.save();
              ctx.translate(sx, sy);
              ctx.rotate(a + Math.PI / 2);
              ctx.fillStyle = isFour ? "#312e81" : "#1e293b";
              ctx.strokeStyle = isFour ? "#c084fc" : "#fb7185";
              ctx.lineWidth = isFour ? 2.4 : 1.8;
              ctx.fillRect(-10, -3, 20, 6);
              ctx.strokeRect(-10, -3, 20, 6);
              ctx.restore();
            }
            if (isFour) {
              ctx.strokeStyle = "#a855f7";
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.arc(p2.x, p2.y, t * 42, 0, Math.PI * 2);
              ctx.stroke();
            }
          } else if (e.fx === "happy_ghast") {
            ctx.strokeStyle = "#2dd4bf";
            ctx.fillStyle = "rgba(45, 212, 191, 0.18)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, 12 + t * 44, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (e.fx === "strider") {
            ctx.fillStyle = "rgba(249, 115, 22, 0.35)";
            ctx.strokeStyle = "#ef4444";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(p2.x, p2.y, 38 * t, 26 * t, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (e.fx === "creeper_3") {
            for (let k = 0; k < 4; k++) {
              const a = t * 4 + Math.PI * k / 2;
              ctx.fillStyle = "#ef4444";
              ctx.fillRect(p1.x + Math.cos(a) * 20 - 4, p1.y - 4 + Math.sin(a) * 14 - 4, 8, 8);
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(p1.x + Math.cos(a) * 20 - 4, p1.y - 4 + Math.sin(a) * 14 - 1, 8, 2);
            }
          } else if (e.fx === "turtle") {
            ctx.fillStyle = "rgba(52, 211, 153, 0.30)";
            ctx.strokeStyle = "#34d399";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y + 4, 22, Math.PI, Math.PI * 2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (e.fx === "camel" || e.fx === "camel_stomp") {
            if (e.fx === "camel") {
              ctx.fillStyle = "rgba(234, 179, 8, 0.45)";
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.arc(p1.x, p1.y, Math.hypot(p2.x - p1.x, p2.y - p1.y) * Math.min(1, t * 1.4), ang - 0.32, ang + 0.32);
              ctx.closePath();
              ctx.fill();
            } else {
              ctx.strokeStyle = "#f59e0b";
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.arc(p1.x, p1.y, t * 52, 0, Math.PI * 2);
              ctx.stroke();
            }
          } else if (e.fx === "panda") {
            ctx.strokeStyle = "#f8fafc";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y - 2, 18, 0, Math.PI);
            ctx.stroke();
            ctx.strokeStyle = "#4ade80";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, t * 40, 0, Math.PI * 2);
            ctx.stroke();
          } else if (e.fx === "glow_squid") {
            ctx.strokeStyle = "#2dd4bf";
            ctx.lineWidth = 4 * (1 - t * 0.4);
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
            ctx.fillStyle = "rgba(103, 232, 249, 0.45)";
            ctx.beginPath();
            ctx.arc(p2.x, p2.y - 4, 14, 0, Math.PI * 2);
            ctx.fill();
          } else if (e.fx === "dolphin") {
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, 12 + t * 38, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(p1.x, p1.y - 6, 16, Math.PI, Math.PI * 2);
            ctx.stroke();
          } else if (e.fx === "cave_spider") {
            ctx.strokeStyle = "#4ade80";
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
            ctx.fillStyle = "#bef264";
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, 5, 0, Math.PI * 2);
            ctx.fill();
          } else if (e.fx === "librarian") {
            ctx.strokeStyle = "#c084fc";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, t * 38, 0, Math.PI * 2);
            ctx.stroke();
            ctx.font = '700 13px "Be Vietnam Pro", sans-serif';
            ctx.textAlign = "center";
            ctx.fillStyle = "#e879f9";
            ctx.fillText("\u2726 \u2756 \u2726", p2.x, p2.y - 10 - t * 18);
          } else if (e.fx === "iceologer") {
            const cy = p2.y - 28 + Math.sin(t * Math.PI) * 14;
            ctx.fillStyle = "#38bdf8";
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.fillRect(p2.x - 12, cy - 10, 24, 16);
            ctx.strokeRect(p2.x - 12, cy - 10, 24, 16);
            ctx.strokeStyle = "#bae6fd";
            ctx.beginPath();
            ctx.ellipse(p2.x, p2.y, 38 * t, 26 * t, 0, 0, Math.PI * 2);
            ctx.stroke();
          } else if (e.fx === "mauler") {
            ctx.strokeStyle = "#eab308";
            ctx.fillStyle = "rgba(234, 179, 8, 0.25)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y - 4, 20, Math.PI * 0.7, Math.PI * 1.3);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(p1.x, p1.y - 4, 20, -Math.PI * 0.3, Math.PI * 0.3);
            ctx.stroke();
          } else if (e.fx === "desert_scorpion") {
            ctx.strokeStyle = "#4ade80";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.quadraticCurveTo((p1.x + p2.x) / 2, Math.min(p1.y, p2.y) - 42, p2.x, p2.y);
            ctx.stroke();
            ctx.fillStyle = "rgba(234, 179, 8, 0.28)";
            ctx.strokeStyle = "#eab308";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(p2.x, p2.y, 48 * t, 32 * t, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (e.fx === "dragonfly") {
            ctx.strokeStyle = "#38bdf8";
            ctx.fillStyle = "rgba(56, 189, 248, 0.30)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
            for (const wx of [-1, 1]) {
              for (const wy of [-8, 2]) {
                ctx.beginPath();
                ctx.ellipse(p2.x + wx * 12, p2.y + wy, 10, 3.5, wx * wy * 0.04, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
              }
            }
          } else if (e.fx === "capybara") {
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(p1.x, p1.y + 4, 28, 18, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "#fb923c";
            ctx.beginPath();
            ctx.arc(p1.x + Math.cos(t * 5) * 14, p1.y - 12 - t * 10, 4.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (e.fx === "tiger") {
            ctx.strokeStyle = "#f59e0b";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
            ctx.strokeStyle = "#fb7185";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(p2.x - 12, p2.y - 12);
            ctx.lineTo(p2.x + 12, p2.y + 10);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(p2.x - 4, p2.y - 14);
            ctx.lineTo(p2.x + 16, p2.y + 4);
            ctx.stroke();
          } else if (e.fx === "entity303") {
            const ph = 64 * (1 - t * 0.35);
            ctx.fillStyle = "rgba(239, 68, 68, 0.38)";
            ctx.strokeStyle = "#f97316";
            ctx.lineWidth = 2.8;
            ctx.fillRect(p2.x - 16, p2.y - ph, 32, ph);
            ctx.strokeRect(p2.x - 16, p2.y - ph, 32, ph);
            ctx.strokeStyle = "#ef4444";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, t * 48, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "#fecaca";
            ctx.fillRect(p2.x - 10, p2.y - ph + 10, 6, 4);
            ctx.fillRect(p2.x + 4, p2.y - ph + 10, 6, 4);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(p2.x - 3, p2.y - ph - 10, 6, 18);
            ctx.fillRect(p2.x - 9, p2.y - ph - 4, 18, 5);
          } else if (e.fx === "golden_eden") {
            const rad = 16 + t * 52;
            ctx.fillStyle = "rgba(253, 224, 71, 0.28)";
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, rad, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            for (let k = 0; k < 8; k++) {
              const a = Math.PI * k / 4 + t;
              ctx.beginPath();
              ctx.moveTo(p2.x, p2.y);
              ctx.lineTo(p2.x + Math.cos(a) * rad, p2.y + Math.sin(a) * rad);
              ctx.stroke();
            }
          } else if (e.fx === "ravager" || e.fx === "ravager_blast") {
            if (e.fx === "ravager") {
              ctx.fillStyle = "rgba(148, 163, 184, 0.35)";
              ctx.strokeStyle = "#eab308";
              ctx.lineWidth = 3.5;
              ctx.beginPath();
              ctx.arc(p1.x, p1.y, 24, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            } else {
              ctx.strokeStyle = "#a855f7";
              ctx.fillStyle = "rgba(168, 85, 247, 0.24)";
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.arc(p1.x, p1.y, 18 + t * 56, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }
          } else if (e.fx === "piglin_brute") {
            ctx.strokeStyle = "#f5c451";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, 24, t * 4, t * 4 + Math.PI * 1.4);
            ctx.stroke();
            ctx.fillStyle = "#fb923c";
            ctx.beginPath();
            ctx.arc(p1.x + Math.cos(t * 6) * 24, p1.y + Math.sin(t * 6) * 16, 6, 0, Math.PI * 2);
            ctx.fill();
          } else if (e.fx === "zoglin") {
            ctx.strokeStyle = "#f97316";
            ctx.lineWidth = 3.5;
            for (let k = 0; k < 6; k++) {
              const a = Math.PI * k / 3 + t;
              ctx.beginPath();
              ctx.moveTo(p1.x + Math.cos(a) * 10, p1.y + Math.sin(a) * 8);
              ctx.lineTo(p1.x + Math.cos(a) * 32, p1.y + Math.sin(a) * 24);
              ctx.stroke();
            }
          } else if (e.fx === "slime") {
            const sy = p2.y - Math.sin(t * Math.PI) * 32;
            const sz = 16 + Math.sin(t * Math.PI) * 6;
            ctx.fillStyle = "rgba(74, 222, 128, 0.45)";
            ctx.strokeStyle = "#4ade80";
            ctx.lineWidth = 2.5;
            ctx.fillRect(p2.x - sz, sy - sz * 0.8, sz * 2, sz * 1.6);
            ctx.strokeRect(p2.x - sz, sy - sz * 0.8, sz * 2, sz * 1.6);
          } else if (e.fx === "snow_golem") {
            for (let k = 0; k < 5; k++) {
              const bt = Math.max(0, Math.min(1, t * 1.4 - k * 0.1));
              const sx = p1.x + (p2.x - p1.x) * bt + (k - 2) * 5 * (1 - bt);
              const sy = p1.y + (p2.y - p1.y) * bt - Math.sin(bt * Math.PI) * 14;
              ctx.fillStyle = "#ffffff";
              ctx.beginPath();
              ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (e.fx === "weaponsmith") {
            ctx.strokeStyle = "#fbbf24";
            ctx.fillStyle = "rgba(251, 191, 36, 0.25)";
            ctx.lineWidth = 3.5;
            ctx.fillRect(p1.x - 14, p1.y - 6, 28, 12);
            ctx.strokeRect(p1.x - 14, p1.y - 6, 28, 12);
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, 18 + t * 22, 0, Math.PI * 2);
            ctx.stroke();
          } else if (e.fx === "vex") {
            ctx.strokeStyle = "#c084fc";
            ctx.lineWidth = 5 * (1 - t * 0.5);
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
            ctx.strokeStyle = "#67e8f9";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y - 8);
            ctx.lineTo(p2.x, p2.y - 8);
            ctx.stroke();
          } else if (e.fx === "allay") {
            const cols = ["#38bdf8", "#4ade80", "#f472b6", "#fde047"];
            ctx.font = '700 14px "Be Vietnam Pro", sans-serif';
            ctx.textAlign = "center";
            for (let k = 0; k < 6; k++) {
              ctx.fillStyle = cols[k % cols.length];
              const rx = p2.x + Math.cos(k * 1.1) * 26, ry = p2.y - 44 * (1 - t) + Math.sin(k * 1.4) * 14;
              ctx.fillText(k % 2 === 0 ? "\u2666" : "\u266A", rx, ry);
            }
          } else if (e.fx === "enderman_rage" || e.fx === "enderman") {
            if (e.fx === "enderman_rage") {
              ctx.strokeStyle = "#a855f7";
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.arc(p1.x, p1.y, t * 44, 0, Math.PI * 2);
              ctx.stroke();
              ctx.fillStyle = "#e879f9";
              ctx.beginPath();
              ctx.ellipse(p1.x, p1.y - 12, 12, 5, 0, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.strokeStyle = "#a855f7";
              ctx.lineWidth = 7 * (1 - t * 0.4);
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
              ctx.strokeStyle = "#f8fafc";
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          } else if (e.fx === "creeper_4") {
            const mx = p1.x + (p2.x - p1.x) * t;
            const my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 44;
            ctx.fillStyle = "#ef4444";
            ctx.fillRect(mx - 5, my - 5, 10, 10);
            if (t > 0.72) {
              ctx.strokeStyle = "#22c55e";
              ctx.fillStyle = "rgba(249, 115, 22, 0.35)";
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(p2.x, p2.y, (t - 0.72) * 120, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }
          } else if (e.fx === "axolotl") {
            ctx.strokeStyle = "#f472b6";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
            ctx.strokeStyle = "#38bdf8";
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, t * 40, 0, Math.PI * 2);
            ctx.stroke();
          } else if (e.fx === "nautilus" || e.fx === "zombie_nautilus") {
            const isZom = e.fx === "zombie_nautilus";
            ctx.strokeStyle = isZom ? "#4ade80" : "#38bdf8";
            ctx.lineWidth = 3.2;
            for (let k = 0; k < 3; k++) {
              ctx.beginPath();
              ctx.arc(p1.x, p1.y, 12 + k * 7, t * 3 + k, t * 3 + k + Math.PI * 1.3);
              ctx.stroke();
            }
            if (isZom) {
              ctx.fillStyle = "rgba(74, 222, 128, 0.25)";
              ctx.beginPath();
              ctx.arc(p1.x, p1.y, 26, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (e.fx === "barnacle") {
            ctx.strokeStyle = "#0ea5e9";
            ctx.lineWidth = 4;
            for (let k = 0; k < 4; k++) {
              const a = Math.PI * k / 2 + t * 2;
              ctx.beginPath();
              ctx.moveTo(p2.x, p2.y);
              ctx.quadraticCurveTo(p2.x + Math.cos(a) * 18, p2.y - 24, p2.x + Math.cos(a) * 34, p2.y + Math.sin(a) * 18);
              ctx.stroke();
            }
          } else if (e.fx === "great_white_shark") {
            const snap = Math.sin(Math.min(1, t * 1.4) * Math.PI);
            const gap = 20 * (1 - snap * 0.85);
            ctx.fillStyle = "#f8fafc";
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 2;
            for (const tx of [-12, -4, 4, 12]) {
              ctx.beginPath();
              ctx.moveTo(p2.x + tx - 4, p2.y - gap);
              ctx.lineTo(p2.x + tx + 4, p2.y - gap);
              ctx.lineTo(p2.x + tx, p2.y - gap + 10);
              ctx.closePath();
              ctx.fill();
              ctx.beginPath();
              ctx.moveTo(p2.x + tx - 4, p2.y + gap);
              ctx.lineTo(p2.x + tx + 4, p2.y + gap);
              ctx.lineTo(p2.x + tx, p2.y + gap - 10);
              ctx.closePath();
              ctx.fill();
            }
            ctx.strokeStyle = "#fb7185";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          } else if (e.fx === "lion") {
            ctx.strokeStyle = "#f5c451";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, 22, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "rgba(245, 196, 81, 0.32)";
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.arc(p1.x, p1.y, 120 * Math.min(1, t * 1.3), ang - 0.28, ang + 0.28);
            ctx.closePath();
            ctx.fill();
          } else if (e.fx === "komodo_dragon") {
            for (let k = 0; k < 5; k++) {
              const ox = Math.cos(k * 1.3) * 26, oy = Math.sin(k * 1.7) * 16;
              const drop = (1 - Math.min(1, t * 1.4)) * 38;
              ctx.fillStyle = k % 2 === 0 ? "#eab308" : "#4ade80";
              ctx.fillRect(p2.x + ox - 5, p2.y + oy - drop - 5, 10, 10);
            }
          } else if (e.fx === "vulture") {
            ctx.strokeStyle = "#fb7185";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(p1.x - 14, p1.y - 6, 20, Math.PI * 0.9, Math.PI * 1.8);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(p1.x + 14, p1.y - 6, 20, Math.PI * 1.2, Math.PI * 2.1);
            ctx.stroke();
          } else if (e.fx === "iron_golem") {
            const drop = (1 - Math.min(1, t * 1.6)) * 26;
            ctx.fillStyle = "#cbd5e1";
            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 2.5;
            ctx.fillRect(p2.x - 20, p2.y - 12 - drop, 12, 14);
            ctx.strokeRect(p2.x - 20, p2.y - 12 - drop, 12, 14);
            ctx.fillRect(p2.x + 8, p2.y - 12 - drop, 12, 14);
            ctx.strokeRect(p2.x + 8, p2.y - 12 - drop, 12, 14);
            ctx.strokeStyle = "#f5c451";
            ctx.lineWidth = 4.5;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, 14 + t * 56, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = "#fb7185";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, 8 + t * 36, 0, Math.PI * 2);
            ctx.stroke();
          } else if (e.fx === "meow") {
            ctx.strokeStyle = "#67e8f9";
            ctx.fillStyle = "rgba(103, 232, 249, 0.20)";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, 30 * t + 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.strokeStyle = "#bae6fd";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, 58 * t + 10, 0, Math.PI * 2);
            ctx.stroke();
          } else if (e.fx === "illusioner") {
            ctx.strokeStyle = "#c084fc";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, 20 + t * 38, 0, Math.PI * 2);
            ctx.stroke();
          } else if (e.fx === "magma_cube") {
            const my = p2.y - Math.sin(t * Math.PI) * 36;
            const sz = 18 + Math.sin(t * Math.PI) * 5;
            ctx.fillStyle = "rgba(249, 115, 22, 0.50)";
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 2.8;
            ctx.fillRect(p2.x - sz, my - sz * 0.85, sz * 2, sz * 1.7);
            ctx.strokeRect(p2.x - sz, my - sz * 0.85, sz * 2, sz * 1.7);
          } else if (e.fx === "ghast") {
            const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.3), my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.3);
            ctx.fillStyle = "#f97316";
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(mx, my, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            if (t > 0.65) {
              ctx.fillStyle = "rgba(239, 68, 68, 0.32)";
              ctx.beginPath();
              ctx.arc(p2.x, p2.y, (t - 0.65) * 165, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }
          } else if (e.fx === "elder_guardian") {
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 6 * (1 - t * 0.3);
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y - 6);
            ctx.lineTo(p2.x, p2.y - 4);
            ctx.stroke();
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y - 6);
            ctx.lineTo(p2.x, p2.y - 4);
            ctx.stroke();
            ctx.strokeStyle = "#f472b6";
            ctx.beginPath();
            ctx.ellipse(p2.x, p2.y - 4, 16, 9, 0, 0, Math.PI * 2);
            ctx.stroke();
          } else if (e.fx === "creaking") {
            ctx.strokeStyle = "#eab308";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, 16 + t * 50, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "#fde047";
            ctx.fillRect(p2.x - 8, p2.y - 16, 5, 5);
            ctx.fillRect(p2.x + 3, p2.y - 16, 5, 5);
          } else if (e.fx === "sniffer") {
            ctx.strokeStyle = "#eab308";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, t * 88, 0, Math.PI * 2);
            ctx.stroke();
            for (let k = 0; k < 8; k++) {
              const a = Math.PI * k / 4;
              const rx = p1.x + Math.cos(a) * 44, ry = p1.y + Math.sin(a) * 28 - (1 - Math.min(1, t * 1.4)) * 42;
              ctx.fillStyle = "#d97706";
              ctx.fillRect(rx - 5, ry - 5, 10, 10);
            }
          } else if (e.fx === "warden") {
            for (let k = 0; k < 3; k++) {
              const rt = Math.max(0, t - k * 0.14);
              if (rt <= 0) continue;
              ctx.strokeStyle = k % 2 === 0 ? "#2dd4bf" : "#0f766e";
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.arc(p2.x, p2.y, rt * 65, 0, Math.PI * 2);
              ctx.stroke();
            }
          } else if (e.fx === "creeper_5") {
            const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.5), my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.5) - Math.sin(Math.min(1, t * 1.5) * Math.PI) * 28;
            ctx.fillStyle = "#fde047";
            ctx.fillRect(mx - 5, my - 5, 10, 10);
            if (t > 0.55) {
              ctx.strokeStyle = "#22c55e";
              ctx.lineWidth = 3.5;
              ctx.beginPath();
              ctx.arc(p2.x, p2.y, (t - 0.55) * 95, 0, Math.PI * 2);
              ctx.stroke();
            }
          } else if (e.fx === "breeze" || e.fx === "blaze") {
            if (e.fx === "breeze") {
              ctx.strokeStyle = "#2dd4bf";
              ctx.lineWidth = 7 * (1 - t * 0.4);
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
              for (let k = 0; k < 3; k++) {
                ctx.beginPath();
                ctx.ellipse(p1.x, p1.y - k * 8, 16 + k * 5, 6, t * 5, 0, Math.PI * 2);
                ctx.stroke();
              }
            } else {
              for (let k = 0; k < 4; k++) {
                const a = t * 6 + Math.PI * k / 2;
                ctx.fillStyle = "#fde047";
                ctx.fillRect(p1.x + Math.cos(a) * 22 - 2, p1.y + Math.sin(a) * 14 - 8, 4, 16);
              }
            }
          } else if (e.fx === "wandering_trader") {
            for (let k = 0; k < 6; k++) {
              const bt = Math.max(0, Math.min(1, t * 1.3 - k * 0.08));
              const ex = p1.x + (p2.x - p1.x) * bt + Math.sin(k * 2) * 18 * bt;
              const ey = p1.y + (p2.y - p1.y) * bt - Math.sin(bt * Math.PI) * 32;
              ctx.fillStyle = "#4ade80";
              ctx.save();
              ctx.translate(ex, ey);
              ctx.rotate(Math.PI / 4);
              ctx.fillRect(-4, -4, 8, 8);
              ctx.restore();
            }
          } else if (e.fx === "frog_green" || e.fx === "frog_warm" || e.fx === "frog_cold") {
            if (e.fx === "frog_green") {
              ctx.strokeStyle = "#4ade80";
              ctx.fillStyle = "rgba(74, 222, 128, 0.22)";
              ctx.lineWidth = 3.5;
              ctx.beginPath();
              ctx.arc(p1.x, p1.y, 18 + t * 50, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            } else if (e.fx === "frog_warm") {
              ctx.strokeStyle = "#f97316";
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.arc(p1.x, p1.y, 18 + t * 50, 0, Math.PI * 2);
              ctx.stroke();
              ctx.font = '700 15px "Be Vietnam Pro", sans-serif';
              ctx.fillStyle = "#fde047";
              ctx.fillText("\u266B \u266A", p1.x, p1.y - 18 - t * 16);
            } else {
              ctx.strokeStyle = "#67e8f9";
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          } else if (e.fx === "wildfire_erupt" || e.fx === "wildfire") {
            if (e.fx === "wildfire_erupt") {
              ctx.strokeStyle = "#f97316";
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.arc(p1.x, p1.y, 18 + t * 80, 0, Math.PI * 2);
              ctx.stroke();
              for (let k = 0; k < 4; k++) {
                const a = t * 4 + Math.PI * k / 2;
                ctx.fillStyle = "#78350f";
                ctx.strokeStyle = "#fde047";
                ctx.fillRect(p1.x + Math.cos(a) * 26 - 6, p1.y + Math.sin(a) * 16 - 9, 12, 18);
                ctx.strokeRect(p1.x + Math.cos(a) * 26 - 6, p1.y + Math.sin(a) * 16 - 9, 12, 18);
              }
            } else {
              const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.4), my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.4);
              ctx.fillStyle = "#f97316";
              ctx.beginPath();
              ctx.arc(mx, my, 9, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (e.fx === "mammoth" || e.fx === "mammoth_p2") {
            if (e.fx === "mammoth") {
              ctx.strokeStyle = "#67e8f9";
              ctx.lineWidth = 3.5;
              ctx.beginPath();
              ctx.arc(p2.x, p2.y, t * 38, 0, Math.PI * 2);
              ctx.stroke();
            } else {
              ctx.strokeStyle = "#f8fafc";
              ctx.lineWidth = 5;
              ctx.beginPath();
              ctx.arc(p1.x - 16, p1.y, 24, -Math.PI * 0.7, Math.PI * 0.1);
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(p1.x + 16, p1.y, 24, Math.PI * 0.9, Math.PI * 1.7);
              ctx.stroke();
              ctx.strokeStyle = "#67e8f9";
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.arc(p1.x, p1.y, 16 + t * 65, 0, Math.PI * 2);
              ctx.stroke();
            }
          } else if (e.fx === "whale" || e.fx === "whale_chomp") {
            ctx.strokeStyle = "#0ea5e9";
            ctx.lineWidth = 4;
            for (let k = 0; k < 3; k++) {
              ctx.beginPath();
              ctx.arc(p2.x, p2.y, 14 + k * 12, t * 5 + k, t * 5 + k + Math.PI * 1.3);
              ctx.stroke();
            }
            ctx.fillStyle = "rgba(14, 165, 233, 0.35)";
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, 28 * (1 - t * 0.3), 0, Math.PI * 2);
            ctx.fill();
          } else if (e.fx === "qmynh") {
            const rad = 20 + t * 92;
            ctx.fillStyle = "rgba(245, 196, 81, 0.25)";
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 4.5;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, rad, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.strokeStyle = "#ef4444";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, rad * 0.55, 0, Math.PI * 2);
            ctx.stroke();
          } else if (e.fx === "wither_boss") {
            for (let k = -1; k <= 1; k++) {
              const prog = Math.min(1, t * 1.35);
              const mx = p1.x + (p2.x - p1.x) * prog + k * 14 * (1 - prog * 0.4);
              const my = p1.y + (p2.y - p1.y) * prog - Math.abs(k) * 8;
              ctx.fillStyle = "#0f172a";
              ctx.strokeStyle = "#a855f7";
              ctx.lineWidth = 2.5;
              ctx.fillRect(mx - 6, my - 6, 12, 12);
              ctx.strokeRect(mx - 6, my - 6, 12, 12);
              ctx.fillStyle = "#fb7185";
              ctx.fillRect(mx - 3, my - 2, 2, 2);
              ctx.fillRect(mx + 1, my - 2, 2, 2);
            }
            if (t > 0.65) {
              ctx.strokeStyle = "#a855f7";
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(p2.x, p2.y, (t - 0.65) * 110, 0, Math.PI * 2);
              ctx.stroke();
            }
          } else if (e.fx === "ender_dragon") {
            ctx.fillStyle = "rgba(192, 132, 252, 0.28)";
            ctx.strokeStyle = "#e879f9";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, 16 + t * 62, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            for (let k = 0; k < 5; k++) {
              const a = t * 5 + Math.PI * 2 * k / 5;
              ctx.fillStyle = "#c084fc";
              ctx.beginPath();
              ctx.arc(p2.x + Math.cos(a) * 32, p2.y + Math.sin(a) * 20, 5, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (e.fx === "null_entity") {
            ctx.fillStyle = "rgba(232, 121, 249, 0.40)";
            ctx.fillRect(p2.x - 20, p2.y - 5, 40, 10);
            ctx.fillRect(p2.x - 5, p2.y - 24, 10, 40);
            ctx.strokeStyle = "#0f172a";
            ctx.lineWidth = 3;
            ctx.strokeRect(p2.x - 20, p2.y - 5, 40, 10);
            for (let k = 0; k < 4; k++) {
              const gx = p2.x + Math.sin(t * 25 + k * 2) * 18;
              const gy = p2.y - 18 + k * 10;
              ctx.fillStyle = k % 2 === 0 ? "#020617" : "#e879f9";
              ctx.fillRect(gx - 12, gy, 24, 3);
            }
          } else if (e.fx === "herobrine") {
            ctx.fillStyle = "rgba(253, 224, 71, 0.28)";
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, 18 + t * 72, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillRect(p2.x - 14, p2.y - 88 * (1 - t * 0.2), 28, 88);
            drawLightningBolt(p2.x - 8, p2.y - 96, p2.x, p2.y, "#ffffff");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(p2.x - 10, p2.y - 24, 7, 4);
            ctx.fillRect(p2.x + 3, p2.y - 24, 7, 4);
          } else if (e.fx === "ocean_coral") {
            ctx.strokeStyle = "#2dd4bf";
            ctx.fillStyle = "rgba(45, 212, 191, 0.16)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, 24 + t * 44, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            const bCols = ["#38bdf8", "#f472b6", "#2dd4bf", "#fde047"];
            for (let k = 0; k < 4; k++) {
              const a = t * 3 + Math.PI * k / 2;
              ctx.fillStyle = bCols[k];
              ctx.beginPath();
              ctx.arc(p1.x + Math.cos(a) * 20, p1.y - t * 28 + Math.sin(a) * 8, 4.2, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (e.fx === "sea_breeze") {
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, 16 + t * 36, t * 4, t * 4 + Math.PI * 1.4);
            ctx.stroke();
            ctx.strokeStyle = "#bae6fd";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, 10 + t * 24, -t * 3, -t * 3 + Math.PI * 1.2);
            ctx.stroke();
          } else if (e.fx === "golem_summon") {
            const ph = 92 * (1 - t * 0.25);
            ctx.fillStyle = "rgba(251, 191, 36, 0.30)";
            ctx.strokeStyle = "#f5c451";
            ctx.lineWidth = 4;
            ctx.fillRect(p2.x - 16, p2.y - ph, 32, ph);
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, 18 + t * 68, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "#10b981";
            ctx.beginPath();
            ctx.moveTo(p2.x, p2.y - ph - 12);
            ctx.lineTo(p2.x + 8, p2.y - ph - 2);
            ctx.lineTo(p2.x, p2.y - ph + 8);
            ctx.lineTo(p2.x - 8, p2.y - ph - 2);
            ctx.closePath();
            ctx.fill();
          } else if (e.fx === "iron_golem_inferno") {
            ctx.strokeStyle = "#fb7185";
            ctx.fillStyle = "rgba(249, 115, 22, 0.22)";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, 24 + t * 22, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            for (let k = 0; k < 4; k++) {
              const a = t * 6 + Math.PI * k / 2;
              ctx.fillStyle = "#fde047";
              ctx.beginPath();
              ctx.arc(p1.x + Math.cos(a) * 26, p1.y + Math.sin(a) * 16, 4.5, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (e.fx === "piglet_summon") {
            ctx.strokeStyle = "#f5c451";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
            ctx.fillStyle = "rgba(244, 114, 182, 0.35)";
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, 14 + t * 28, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#fde047";
            ctx.fillRect(p2.x - 8, p2.y - 22 - t * 8, 16, 5);
          } else if (e.fx === "slime_split") {
            ctx.strokeStyle = "#4ade80";
            ctx.lineWidth = 5 * (1 - t * 0.4);
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.quadraticCurveTo((p1.x + p2.x) / 2, Math.min(p1.y, p2.y) - 24, p2.x, p2.y);
            ctx.stroke();
            ctx.fillStyle = "rgba(74, 222, 128, 0.48)";
            ctx.strokeStyle = "#86efac";
            ctx.lineWidth = 2.5;
            ctx.fillRect(p2.x - 11, p2.y - 10, 22, 20);
            ctx.strokeRect(p2.x - 11, p2.y - 10, 22, 20);
          } else if (e.fx === "creaking_drop") {
            const drop = (1 - Math.min(1, t * 1.5)) * 70;
            ctx.strokeStyle = "#eab308";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, 16 + t * 62, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "#78350f";
            ctx.strokeStyle = "#eab308";
            ctx.lineWidth = 2.5;
            ctx.fillRect(p2.x - 11, p2.y - 26 - drop, 22, 28);
            ctx.strokeRect(p2.x - 11, p2.y - 26 - drop, 22, 28);
            ctx.fillStyle = "#fde047";
            ctx.fillRect(p2.x - 6, p2.y - 20 - drop, 4, 4);
            ctx.fillRect(p2.x + 2, p2.y - 20 - drop, 4, 4);
          } else if (e.fx === "illusion_clone") {
            const bx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.4);
            const by = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.4);
            ctx.strokeStyle = "#c084fc";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(bx, by);
            ctx.stroke();
            ctx.fillStyle = "#f3e8ff";
            ctx.beginPath();
            ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (e.fx === "dragon_hazard") {
            ctx.fillStyle = "rgba(168, 85, 247, 0.24)";
            ctx.strokeStyle = "#e879f9";
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.ellipse(p2.x, p2.y, 48 + t * 12, 28 + t * 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            for (let k = 0; k < 4; k++) {
              const a = t * 4 + Math.PI * k / 2;
              ctx.fillStyle = "#f0abfc";
              ctx.beginPath();
              ctx.arc(p2.x + Math.cos(a) * 26, p2.y + Math.sin(a) * 14 - t * 14, 4, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (e.fx === "creeper_death") {
            ctx.fillStyle = "rgba(249, 115, 22, 0.34)";
            ctx.strokeStyle = "#22c55e";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(p2.x, p2.y, 16 + t * 52, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#052e16";
            ctx.fillRect(p2.x - 8, p2.y - 10, 5, 5);
            ctx.fillRect(p2.x + 3, p2.y - 10, 5, 5);
            ctx.fillRect(p2.x - 4, p2.y - 3, 8, 7);
          }
        }
        ctx.restore();
      }
      const nextParticles = [];
      for (const pt of particles) {
        pt.life += dt;
        if (pt.life >= pt.maxLife) continue;
        pt.vy += pt.gravity * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        if (pt.shape === "circle") {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, Math.max(0.5, pt.size * 0.6), 0, Math.PI * 2);
          ctx.fill();
        } else if (pt.shape === "note") {
          ctx.font = `700 ${Math.round(pt.size * 2.5)}px "Be Vietnam Pro", sans-serif`;
          ctx.textAlign = "center";
          ctx.fillText("\u266A", pt.x, pt.y);
        } else if (pt.shape === "petal") {
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.life * 6);
          ctx.beginPath();
          ctx.ellipse(0, 0, pt.size * 0.75, pt.size * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (pt.shape === "diamond") {
          ctx.translate(pt.x, pt.y);
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size);
        } else if (pt.shape === "plus") {
          ctx.fillRect(pt.x - pt.size * 0.6, pt.y - 1.2, pt.size * 1.2, 2.4);
          ctx.fillRect(pt.x - 1.2, pt.y - pt.size * 0.6, 2.4, pt.size * 1.2);
        } else {
          ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
        }
        ctx.restore();
        nextParticles.push(pt);
      }
      particles = nextParticles;
      const nextTexts = [];
      for (const ft of floatingTexts) {
        ft.life += dt;
        if (ft.life >= ft.maxLife) continue;
        ft.y += ft.vy * dt;
        ft.vy *= 0.94;
        const alpha = ft.life > ft.maxLife * 0.6 ? (1 - ft.life / ft.maxLife) / 0.4 : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.font = `700 ${Math.round(13.5 * ft.scale)}px "Be Vietnam Pro", sans-serif`;
        ctx.textAlign = "center";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#050b16";
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
        nextTexts.push(ft);
      }
      floatingTexts = nextTexts;
    }
    return {
      preloadManifest,
      handleCombatEvents,
      clearCombatAnims,
      findCombatUnitAt,
      hitTestCarouselEntry,
      renderFrame
    };
  }

  // src/components/TopBar.jsx
  var import_react2 = __toESM(require_react(), 1);

  // src/components/Icons.jsx
  var import_react = __toESM(require_react(), 1);
  var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
  function SvgBase({ children, size = 14, className = "", title = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "svg",
      {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "1.9",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className: className ? `ui-svg ${className}` : "ui-svg",
        "aria-hidden": title ? void 0 : "true",
        role: title ? "img" : void 0,
        children: [
          title ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: title }) : null,
          children
        ]
      }
    );
  }
  function SwordsIcon({ size = 14, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SvgBase, { size, className, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5 19L19 5M15 5h4v4M14 14l5 5M5 5l5 5M9 5H5v4M5 14l2 2" }) });
  }
  function CoinIcon({ size = 14, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SvgBase, { size, className, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "12,2 20,7 20,17 12,22 4,17 4,7" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "12,6 16,9 16,15 12,18 8,15 8,9", fill: "currentColor", fillOpacity: "0.22" })
    ] });
  }
  function HeartIcon({ size = 14, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SvgBase, { size, className, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "path",
      {
        d: "M12 20.5L4.5 13C2.5 11 2.5 7.5 4.8 5.6C7 3.8 10 4.5 12 7C14 4.5 17 3.8 19.2 5.6C21.5 7.5 21.5 11 19.5 13L12 20.5Z",
        fill: "currentColor",
        fillOpacity: "0.24"
      }
    ) });
  }
  function CrystalIcon({ size = 14, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SvgBase, { size, className, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "12,2 19,9 12,22 5,9", fill: "currentColor", fillOpacity: "0.2" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5 9h14M12 2v20" })
    ] });
  }
  function HexIcon({ size = 14, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SvgBase, { size, className, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "12,2 20.5,7 20.5,17 12,22 3.5,17 3.5,7", fill: "currentColor", fillOpacity: "0.22" }) });
  }
  function BoltIcon({ size = 14, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SvgBase, { size, className, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "13,2 4,14 11,14 10,22 20,10 13,10", fill: "currentColor", fillOpacity: "0.22" }) });
  }
  function RefreshIcon({ size = 14, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SvgBase, { size, className, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M20 6v5h-5M4 18v-5h5" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6.5 9A7 7 0 0 1 19 8M17.5 15A7 7 0 0 1 5 16" })
    ] });
  }
  function LockIcon({ locked = true, size = 14, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SvgBase, { size, className, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "5", y: "11", width: "14", height: "10", rx: "1", fill: "currentColor", fillOpacity: "0.16" }),
      locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 11V7a4 4 0 0 1 8 0v4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 11V7a4 4 0 0 1 7.6-1.7" })
    ] });
  }
  function PinIcon({ size = 13, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SvgBase, { size, className, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 17v5M7 4h10l-1.5 6 2.5 3H6l2.5-3z", fill: "currentColor", fillOpacity: "0.2" }) });
  }
  function ShieldIcon({ size = 14, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SvgBase, { size, className, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z", fill: "currentColor", fillOpacity: "0.18" }) });
  }
  function AnvilIcon({ size = 14, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SvgBase, { size, className, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 8h15l3 2.5L18 13H9l-1 4h9v3H5v-3l2-4H4L3 8z", fill: "currentColor", fillOpacity: "0.22" }) });
  }
  function RemoverIcon({ size = 14, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SvgBase, { size, className, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6 4a5 5 0 0 0 0 8l6 4 6-4a5 5 0 0 0 0-8M8 16l-2 5M16 16l2 5" }) });
  }
  function WheelIcon({ size = 14, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SvgBase, { size, className, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "12", cy: "12", r: "9" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "12", cy: "12", r: "2.5" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 3v6.5M12 14.5V21M3 12h6.5M14.5 12H21" })
    ] });
  }
  function HomeIcon({ size = 14, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SvgBase, { size, className, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" }) });
  }
  function EyeIcon({ size = 14, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SvgBase, { size, className, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "12", cy: "12", r: "2.8" })
    ] });
  }
  function CheckIcon({ size = 13, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SvgBase, { size, className, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", { points: "4,12 10,18 20,6" }) });
  }
  function CloseIcon({ size = 13, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SvgBase, { size, className, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6 6l12 12M18 6L6 18" }) });
  }
  function StarIcon({ size = 13, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SvgBase, { size, className, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "polygon",
      {
        points: "12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6",
        fill: "currentColor",
        fillOpacity: "0.28"
      }
    ) });
  }
  function SparkIcon({ size = 13, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SvgBase, { size, className, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z", fill: "currentColor", fillOpacity: "0.24" }) });
  }
  function TargetIcon({ size = 13, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SvgBase, { size, className, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "12", cy: "12", r: "8" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "12", cy: "12", r: "3" })
    ] });
  }
  function FlameIcon({ size = 13, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SvgBase, { size, className, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 2c2 4 6 6 6 11a6 6 0 1 1-12 0c0-3 2-5.5 3.5-7.5 0 2 1.5 3 2.5 3 0-2.5 0-4.5 0-6.5z", fill: "currentColor", fillOpacity: "0.25" }) });
  }
  function DropIcon({ size = 13, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SvgBase, { size, className, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 3s6 6.5 6 11a6 6 0 1 1-12 0c0-4.5 6-11 6-11z", fill: "currentColor", fillOpacity: "0.25" }) });
  }
  function ChatIcon({ size = 14, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SvgBase, { size, className, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4 5h16v11H9l-5 4V5z", fill: "currentColor", fillOpacity: "0.16" }) });
  }
  function SendIcon({ size = 13, className = "" }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SvgBase, { size, className, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: "3,4 21,12 3,20 7,12", fill: "currentColor", fillOpacity: "0.24" }) });
  }

  // src/components/TopBar.jsx
  var import_jsx_runtime2 = __toESM(require_jsx_runtime(), 1);
  var PHASE_NAMES = {
    LOBBY: "Ph\xF2ng Ch\u1EDD",
    CAROUSEL: "\u0110i Ch\u1EE3",
    PLANNING: "Chu\u1EA9n B\u1ECB",
    COMBAT: "Giao Tranh",
    ENDED: "K\u1EBFt Th\xFAc"
  };
  function TopBar({ state, onOpenLobby, onSkip, onHome, onLeave }) {
    const phase = state?.phase || "LOBBY";
    const inMatch = phase !== "LOBBY" && Boolean(state?.self);
    const scouting = inMatch && state.self.scoutSeat !== state.self.seatIndex;
    const showSkip = inMatch && phase === "PLANNING" && !state.self.eliminated;
    const pct = phase === "CAROUSEL" ? (state?.phaseSec ?? 0) / (state?.carousel?.durationSec || 28) * 100 : phase === "PLANNING" ? (state?.phaseSec ?? 0) / 35 * 100 : phase === "COMBAT" ? (state?.phaseSec ?? 0) / 40 * 100 : 100;
    let skipLabel = "B\u1ECF qua ch\u1EDD";
    const skipDone = Boolean(state?.hasVotedSkip);
    if ((state?.livingHumans || 0) >= 2) {
      skipLabel = skipDone ? `\u0110\xE3 s\u1EB5n s\xE0ng (${state.skipVotes}/${state.livingHumans})` : `S\u1EB5n s\xE0ng \u0111\u1EA5u (${state.skipVotes}/${state.livingHumans})`;
    }
    const interest = state?.self ? Math.min(state.self.maxInterest ?? 5, Math.floor((state.self.gold || 0) / 10)) : 0;
    const winS = state?.self?.winStreak || 0;
    const lossS = state?.self?.lossStreak || 0;
    const streakN = Math.max(winS, lossS);
    const streakGold = streakN >= 6 ? 3 : streakN >= 4 ? 2 : streakN >= 2 ? 1 : 0;
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("header", { className: "topbar", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "topbar-left", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "brand", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(SwordsIcon, { size: 15 }),
          "Teamfight Craftic"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "stage-trapezoid", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { id: "stageBadge", className: "stage-label", children: phase === "LOBBY" ? "LOBBY" : `V\xD2NG ${state?.stageLabel || ""}` }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { id: "phaseBadge", className: "phase-label", children: state?.paused ? "T\u1EA0M D\u1EEANG" : PHASE_NAMES[phase] || phase }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "timer-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "div",
            {
              id: "timerBar",
              className: "timer-bar",
              style: { width: `${Math.max(0, Math.min(100, pct))}%` }
            }
          ) }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { id: "timerText", className: "timer-text", children: phase === "LOBBY" || !state ? "--" : `${state?.paused ? "\u23F8 " : ""}${state.phaseSec}s` })
        ] }),
        inMatch && state?.paused ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { id: "pausedBanner", className: "pill pill-paused", "aria-live": "polite", children: [
          "T\u1EA1m d\u1EEBng",
          state.pausedBy ? ` b\u1EDFi ${state.pausedBy}` : "",
          " \xB7 G\xF5 /resume \u0111\u1EC3 ti\u1EBFp t\u1EE5c"
        ] }) : null,
        inMatch && state?.self ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { id: "topPlayerStats", className: "pill pill-stats", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "stat-hp", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(HeartIcon, { size: 13 }),
            " ",
            state.self.hp
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "stat-sep", children: "\xB7" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "stat-gold", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(CoinIcon, { size: 13 }),
            " ",
            state.self.gold,
            "g (+",
            interest,
            ")"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "stat-sep", children: "\xB7" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "stat-lv", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(CrystalIcon, { size: 13 }),
            " Lv.",
            state.self.level,
            " (",
            state.self.level >= 10 ? "MAX" : `${state.self.xp}/${state.self.xpToNext} XP`,
            ")"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "stat-sep", children: "\xB7" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: `stat-streak${winS > 0 ? " is-win" : lossS > 0 ? " is-loss" : ""}`, children: [
            lossS > 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(DropIcon, { size: 13 }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(FlameIcon, { size: 13 }),
            winS > 0 ? `Th\u1EAFng ${winS}` : lossS > 0 ? `Thua ${lossS}` : "Chu\u1ED7i 0",
            streakGold > 0 ? ` (+${streakGold}g)` : ""
          ] })
        ] }) : null,
        inMatch && state?.self?.scoutingBy?.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { id: "watcherBanner", className: "pill pill-watcher", "aria-live": "polite", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(EyeIcon, { size: 13 }),
          " \u0110ang xem nh\xE0 b\u1EA1n:",
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: state.self.scoutingBy.map((v) => v.name).join(", ") })
        ] }) : null
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "topbar-right", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { id: "btnLobby", className: "btn btn-secondary", type: "button", onClick: onOpenLobby, children: "Ph\xF2ng Ch\u1EDD" }),
        showSkip && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { id: "btnSkip", className: "btn btn-primary", type: "button", onClick: onSkip, children: [
          skipDone ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(CheckIcon, { size: 13 }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(BoltIcon, { size: 13 }),
          skipLabel
        ] }),
        scouting && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { id: "btnHome", className: "btn btn-warn", type: "button", onClick: onHome, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(HomeIcon, { size: 13 }),
          " V\u1EC1 s\xE2n nh\xE0"
        ] }),
        inMatch && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { id: "btnLeave", className: "btn btn-danger", type: "button", onClick: onLeave, children: "Tho\xE1t tr\u1EADn" })
      ] })
    ] });
  }

  // src/components/TraitsPanel.jsx
  var import_react4 = __toESM(require_react(), 1);

  // src/components/ChatPanel.jsx
  var import_react3 = __toESM(require_react(), 1);
  var import_jsx_runtime3 = __toESM(require_jsx_runtime(), 1);
  function ChatPanel({ messages = [], onSendChat, idPrefix = "main", alwaysOpen = false }) {
    const [draft, setDraft] = (0, import_react3.useState)("");
    const [collapsed, setCollapsed] = (0, import_react3.useState)(false);
    const [unread, setUnread] = (0, import_react3.useState)(0);
    const listRef = (0, import_react3.useRef)(null);
    const prevCountRef = (0, import_react3.useRef)(messages.length);
    const isCollapsed = alwaysOpen ? false : collapsed;
    (0, import_react3.useEffect)(() => {
      if (messages.length > prevCountRef.current) {
        if (isCollapsed) {
          setUnread((u) => u + (messages.length - prevCountRef.current));
        }
      }
      prevCountRef.current = messages.length;
      if (!isCollapsed && listRef.current) {
        listRef.current.scrollTop = listRef.current.scrollHeight;
      }
    }, [messages.length, isCollapsed]);
    function handleSubmit(e) {
      e.preventDefault();
      const clean = draft.trim();
      if (!clean) return;
      onSendChat(clean);
      setDraft("");
    }
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { id: `${idPrefix}ChatPanel`, className: `chat-panel${isCollapsed ? " is-collapsed" : ""}`, children: [
      !alwaysOpen ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "panel-header chat-header", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: 5 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ChatIcon, { size: 12 }),
          " Chat Ph\xF2ng",
          isCollapsed && unread > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "chat-unread-pill", children: unread }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "button",
          {
            type: "button",
            className: "btn-mini",
            "aria-expanded": !isCollapsed,
            onClick: () => {
              setCollapsed((prev) => {
                if (prev) setUnread(0);
                return !prev;
              });
            },
            children: isCollapsed ? "M\u1EDF" : "Thu g\u1ECDn"
          }
        )
      ] }) : null,
      !isCollapsed ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("ul", { ref: listRef, id: `${idPrefix}ChatList`, className: "chat-list", children: messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("li", { className: "muted", children: "Ch\u01B0a c\xF3 tin nh\u1EAFn n\xE0o." }) : messages.map((m) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("li", { className: `chat-msg${m.isSelf ? " is-self" : ""}${m.isSystem ? " is-system" : ""}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("strong", { className: "chat-sender", children: [
            m.senderName,
            ":"
          ] }),
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "chat-text", children: m.text })
        ] }, m.id)) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("form", { className: "chat-form", onSubmit: handleSubmit, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("label", { htmlFor: `${idPrefix}ChatInput`, className: "visually-hidden", children: "Nh\u1EAFn v\u1EDBi ph\xF2ng" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "input",
            {
              id: `${idPrefix}ChatInput`,
              type: "text",
              maxLength: 160,
              placeholder: "Nh\u1EAFn ho\u1EB7c g\xF5 /pause, /resume...",
              value: draft,
              onChange: (e) => setDraft(e.target.value)
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { id: `${idPrefix}BtnSendChat`, className: "btn btn-primary chat-send-btn", type: "submit", "aria-label": "G\u1EEDi tin nh\u1EAFn", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(SendIcon, { size: 12 }) })
        ] })
      ] }) : null
    ] });
  }

  // src/components/TraitsPanel.jsx
  var import_jsx_runtime4 = __toESM(require_jsx_runtime(), 1);
  function TraitsPanel({
    state,
    byOrigin,
    byClass,
    manifest,
    onHoverTrait,
    onPinTrait,
    onUnpin,
    onSendChat
  }) {
    const traits = state?.viewArena?.traits || state?.self?.traits;
    const hasPinned = Boolean(state?.self?.pinnedOrigin || state?.self?.pinnedClass);
    const entries = (0, import_react4.useMemo)(() => {
      if (!traits) return [];
      const list = [];
      for (const [k, count] of Object.entries(traits.originCounts || {})) {
        const def = byOrigin[k];
        if (def) {
          list.push({ isOrigin: true, key: k, def, count, tier: traits.originTiers?.[k] || 0 });
        }
      }
      for (const [k, count] of Object.entries(traits.classCounts || {})) {
        const def = byClass[k];
        if (def) {
          list.push({ isOrigin: false, key: k, def, count, tier: traits.classTiers?.[k] || 0 });
        }
      }
      list.sort((a, b) => (b.tier > 0) - (a.tier > 0) || b.tier - a.tier || b.count - a.count);
      return list;
    }, [traits, byOrigin, byClass]);
    return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("aside", { className: "panel panel-left", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "panel-header", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "T\u1ED9c & H\u1EC7" }),
        hasPinned && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { id: "btnUnpin", className: "btn-mini", type: "button", onClick: onUnpin, children: "B\u1ECF ghim" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "hint-line", children: "Click T\u1ED9c/H\u1EC7 \u0111\u1EC3 Ghim \xB7 R\xEA chu\u1ED9t \u0111\u1EC3 xem t\u01B0\u1EDBng" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { id: "traitsList", className: "traits-list", children: !traits ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "muted", children: "V\xE0o tr\u1EADn \u0111\u1EC3 xem T\u1ED9c & H\u1EC7" }) : entries.map((e) => {
        const pinned = e.isOrigin ? state?.self?.pinnedOrigin === e.key : state?.self?.pinnedClass === e.key;
        const iconUrl = manifest.traits?.[e.key] || "";
        return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
          "div",
          {
            className: `trait-card${e.tier > 0 ? " active" : ""}${pinned ? " pinned" : ""}`,
            "data-tier": e.tier,
            onMouseEnter: () => onHoverTrait(e),
            onMouseLeave: () => onHoverTrait(null, e.key),
            onClick: () => {
              onHoverTrait(e);
              onPinTrait(e);
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "trait-top", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "trait-name-wrap", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "trait-hex-badge", "aria-hidden": "true", children: iconUrl ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { className: "pixel-art trait-icon", src: iconUrl, alt: "" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(HexIcon, { size: 13 }) }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
                    pinned ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(PinIcon, { size: 12 }) : null,
                    " ",
                    e.def.displayName
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "trait-count", children: e.count })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "trait-bps", children: (e.def.breakpoints || []).map((bp, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_react4.default.Fragment, { children: [
                i > 0 ? " / " : "",
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: e.count >= bp ? "trait-bp-hit" : void 0, children: bp })
              ] }, bp)) })
            ]
          },
          `${e.isOrigin ? "O" : "C"}_${e.key}`
        );
      }) }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(ChatPanel, { messages: state?.chatMessages || [], onSendChat, idPrefix: "side" })
    ] });
  }

  // src/components/BoardCanvas.jsx
  var import_react5 = __toESM(require_react(), 1);
  var import_jsx_runtime5 = __toESM(require_jsx_runtime(), 1);
  function isPointInsideRect(clientX, clientY, rect) {
    return rect.width > 0 && rect.height > 0 && clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
  }
  function getOwnedUnitAtLoc(state, hit) {
    if (!hit || !state || !state.self || state.self.scoutSeat !== state.self.seatIndex) return null;
    if (hit.area === "board" && hit.row >= 0 && hit.row < 4) {
      return state.self.board?.[hit.row]?.[hit.col] || state.viewArena?.board?.[hit.row]?.[hit.col] || null;
    }
    if (hit.area === "bench" && hit.slot >= 0 && hit.slot < 9) {
      return state.self.bench?.[hit.slot] || null;
    }
    return null;
  }
  function BoardCanvas({
    canvasRef,
    renderer,
    state,
    byChamp,
    byItem,
    manifest,
    selectedLoc,
    setSelectedLoc,
    selectedItemIdx,
    setSelectedItemIdx,
    itemDragRef,
    isItemDragging,
    sellZoneRefs,
    onOverSellChange,
    onInspectUnit,
    removerMode,
    onUseRemover,
    send,
    showToast,
    announceSr
  }) {
    const [isDraggingUnit, setIsDraggingUnit] = (0, import_react5.useState)(false);
    const unitDragRef = (0, import_react5.useRef)(null);
    const tapCandidateRef = (0, import_react5.useRef)(null);
    const hoveredCarouselIdxRef = (0, import_react5.useRef)(null);
    const latestRef = (0, import_react5.useRef)({});
    latestRef.current = {
      state,
      byChamp,
      byItem,
      manifest,
      selectedLoc,
      selectedItemIdx
    };
    (0, import_react5.useEffect)(() => {
      let rafId = 0;
      const tick = (now) => {
        const cv = canvasRef.current;
        if (cv) {
          const ctx = cv.getContext("2d");
          const cur = latestRef.current;
          if (cur.state?.phase !== "CAROUSEL") {
            hoveredCarouselIdxRef.current = null;
          }
          renderer.renderFrame(ctx, cv, now, {
            state: cur.state,
            byChamp: cur.byChamp,
            byItem: cur.byItem,
            manifest: cur.manifest,
            selectedLoc: cur.selectedLoc,
            unitDrag: unitDragRef.current,
            itemDrag: itemDragRef.current,
            hoveredCarouselIdx: hoveredCarouselIdxRef.current
          });
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
    }, [canvasRef, renderer, itemDragRef]);
    function checkOverSellZone(clientX, clientY) {
      for (const ref of sellZoneRefs) {
        const el = ref?.current;
        if (el && isPointInsideRect(clientX, clientY, el.getBoundingClientRect())) {
          return true;
        }
      }
      return false;
    }
    function handleTapAt(clientX, clientY) {
      const cv = canvasRef.current;
      const cur = latestRef.current;
      const st = cur.state;
      if (!cv || !st) return;
      const { cx, cy } = getCanvasCoords(cv, clientX, clientY);
      if (st.phase === "CAROUSEL" && st.carousel) {
        const hitEntry = renderer.hitTestCarouselEntry(st, cx, cy);
        if (!hitEntry) {
          onInspectUnit(null);
          return;
        }
        onInspectUnit({
          id: `carousel_${hitEntry.index}`,
          carouselIndex: hitEntry.index,
          champId: hitEntry.champId,
          star: 1,
          itemIds: hitEntry.itemId ? [hitEntry.itemId] : []
        });
        if (hitEntry.claimedBySeat !== null && hitEntry.claimedBySeat !== void 0 && hitEntry.claimedBySeat >= 0) {
          showToast(`${hitEntry.claimedByName || "Ng\u01B0\u1EDDi ch\u01A1i kh\xE1c"} \u0111\xE3 l\u1EA5y t\u01B0\u1EDBng n\xE0y r\u1ED3i.`);
          return;
        }
        if (st.carousel.myClaimed) {
          showToast("B\u1EA1n \u0111\xE3 ch\u1ECDn t\u01B0\u1EDBng \u1EDF v\xF2ng \u0111i ch\u1EE3 n\xE0y r\u1ED3i.");
          return;
        }
        if (!st.carousel.myUnlocked) {
          showToast(`Ch\u01B0a t\u1EDBi l\u01B0\u1EE3t m\u1EDF kh\xF3a \u2014 ch\u1EDD ${(st.carousel.myWaitSec ?? 0).toFixed(1)}s!`);
          return;
        }
        send({ type: "pick_carousel", index: hitEntry.index });
        return;
      }
      if (st.phase === "COMBAT" && st.combat) {
        const u = renderer.findCombatUnitAt(st, cx, cy, false);
        if (u) {
          onInspectUnit({ ...u, isCombat: true });
        } else {
          onInspectUnit(null);
        }
        return;
      }
      if (!st.self || st.self.eliminated) return;
      if (st.self.scoutSeat !== st.self.seatIndex) {
        const hit2 = hitTestBoardOrBench(cv, clientX, clientY);
        const scoutUnit = hit2?.area === "board" ? st.viewArena?.board?.[hit2.row]?.[hit2.col] : null;
        if (scoutUnit) onInspectUnit(scoutUnit);
        else {
          onInspectUnit(null);
          showToast("\u0110ang do th\xE1m nh\xE0 kh\xE1c \u2014 b\u1EA5m V\u1EC1 s\xE2n nh\xE0 \u0111\u1EC3 thao t\xE1c.");
        }
        return;
      }
      const hit = hitTestBoardOrBench(cv, clientX, clientY);
      if (!hit) {
        setSelectedLoc(null);
        onInspectUnit(null);
        return;
      }
      if (hit.area === "board" && (hit.row < 0 || hit.row >= 4)) {
        const enemyUnit = st.viewArena?.board?.[hit.row]?.[hit.col] || null;
        onInspectUnit(enemyUnit);
        return;
      }
      const clickedUnit = hit.area === "board" ? st.self.board?.[hit.row]?.[hit.col] : st.self.bench?.[hit.slot];
      if (removerMode && clickedUnit && st.phase === "PLANNING") {
        if ((clickedUnit.itemIds || []).length > 0 && onUseRemover) {
          onUseRemover(clickedUnit.uid);
        } else {
          showToast("T\u01B0\u1EDBng n\xE0y ch\u01B0a mang trang b\u1ECB n\xE0o \u0111\u1EC3 th\xE1o.");
        }
        return;
      }
      if (cur.selectedItemIdx >= 0 && clickedUnit) {
        send({ type: "equip_item", itemIdx: cur.selectedItemIdx, unitId: clickedUnit.uid });
        setSelectedItemIdx(-1);
        return;
      }
      if (clickedUnit && st.phase === "PLANNING") {
        onInspectUnit(clickedUnit);
      } else if (!clickedUnit && !cur.selectedLoc) {
        onInspectUnit(null);
      }
      if (!cur.selectedLoc) {
        if (clickedUnit) {
          setSelectedLoc({ area: hit.area, row: hit.row, col: hit.col, slot: hit.slot, uid: clickedUnit.uid });
        }
        return;
      }
      if (cur.selectedLoc.area === hit.area && cur.selectedLoc.row === hit.row && cur.selectedLoc.col === hit.col && cur.selectedLoc.slot === hit.slot) {
        setSelectedLoc(null);
        return;
      }
      send({
        type: "move_unit",
        from: {
          area: cur.selectedLoc.area,
          row: cur.selectedLoc.row,
          col: cur.selectedLoc.col,
          slot: cur.selectedLoc.slot
        },
        to: { area: hit.area, row: hit.row, col: hit.col, slot: hit.slot }
      });
      setSelectedLoc(null);
    }
    function finishUnitDrag(e, isCancel) {
      const drag = unitDragRef.current;
      if (!drag || e && e.pointerId !== drag.pointerId) return;
      unitDragRef.current = null;
      setIsDraggingUnit(false);
      onOverSellChange(false);
      const cv = canvasRef.current;
      if (cv && e) {
        try {
          if (cv.hasPointerCapture(e.pointerId)) cv.releasePointerCapture(e.pointerId);
        } catch (_) {
        }
      }
      if (isCancel) return;
      if (drag.active && e) {
        const cv2 = canvasRef.current;
        const finalOverSell = checkOverSellZone(e.clientX, e.clientY) || drag.overSell;
        const finalDrop = cv2 ? hitTestDropTile(...Object.values(getCanvasCoords(cv2, e.clientX, e.clientY))) : drag.hoverLoc;
        const champName = latestRef.current.byChamp[drag.unit?.champId]?.displayName || "t\u01B0\u1EDBng";
        if (finalOverSell) {
          send({ type: "sell_unit", loc: drag.fromLoc });
          setSelectedLoc(null);
          onInspectUnit(null);
          announceSr(`\u0110\xE3 b\xE1n ${champName}`);
        } else if (finalDrop && !sameLoc(drag.fromLoc, finalDrop)) {
          send({ type: "move_unit", from: drag.fromLoc, to: finalDrop });
          setSelectedLoc(null);
          announceSr(`\u0110\xE3 di chuy\u1EC3n ${champName}`);
        }
      } else if (e) {
        handleTapAt(e.clientX, e.clientY);
      }
    }
    (0, import_react5.useEffect)(() => {
      const onDocPointerMove = (e) => {
        const drag = unitDragRef.current;
        const cv = canvasRef.current;
        if (!drag || !cv || e.pointerId !== drag.pointerId) return;
        const { cx, cy } = getCanvasCoords(cv, e.clientX, e.clientY);
        drag.cx = cx;
        drag.cy = cy;
        if (!drag.active && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 7) {
          drag.active = true;
          setIsDraggingUnit(true);
          onInspectUnit(drag.unit);
        }
        if (drag.active) {
          drag.hoverLoc = hitTestDropTile(cx, cy);
          const overSell = checkOverSellZone(e.clientX, e.clientY);
          if (overSell !== drag.overSell) {
            drag.overSell = overSell;
            onOverSellChange(overSell);
          }
        }
      };
      const onDocPointerUp = (e) => {
        if (unitDragRef.current && e.pointerId === unitDragRef.current.pointerId) {
          finishUnitDrag(e, false);
        }
      };
      const onDocPointerCancel = (e) => {
        if (tapCandidateRef.current?.pointerId === e.pointerId) tapCandidateRef.current = null;
        if (unitDragRef.current && e.pointerId === unitDragRef.current.pointerId) {
          finishUnitDrag(e, true);
        }
      };
      const onKey = (e) => {
        if (e.key === "Escape" && unitDragRef.current) {
          finishUnitDrag({ pointerId: unitDragRef.current.pointerId }, true);
        }
      };
      document.addEventListener("pointermove", onDocPointerMove);
      document.addEventListener("pointerup", onDocPointerUp);
      document.addEventListener("pointercancel", onDocPointerCancel);
      window.addEventListener("keydown", onKey);
      return () => {
        document.removeEventListener("pointermove", onDocPointerMove);
        document.removeEventListener("pointerup", onDocPointerUp);
        document.removeEventListener("pointercancel", onDocPointerCancel);
        window.removeEventListener("keydown", onKey);
      };
    }, []);
    function handlePointerDown(e) {
      if (e.button !== 0 || unitDragRef.current || itemDragRef.current) return;
      const cv = canvasRef.current;
      const st = latestRef.current.state;
      if (!cv) return;
      const { cx, cy } = getCanvasCoords(cv, e.clientX, e.clientY);
      const isOwnView = Boolean(st && st.self && st.self.scoutSeat === st.self.seatIndex);
      const canManageBench = Boolean(isOwnView && (st.phase === "PLANNING" || st.phase === "COMBAT"));
      const hit = canManageBench ? hitTestBoardOrBench(cv, e.clientX, e.clientY) : null;
      const hitUnit = getOwnedUnitAtLoc(st, hit);
      if (canManageBench && hit && hitUnit && (st.phase === "PLANNING" || hit.area === "bench")) {
        const fromLoc = hit.area === "board" ? { area: "board", row: hit.row, col: hit.col } : { area: "bench", slot: hit.slot };
        unitDragRef.current = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          cx,
          cy,
          fromLoc,
          unit: hitUnit,
          active: false,
          hoverLoc: null,
          overSell: false
        };
      } else {
        tapCandidateRef.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY };
      }
    }
    function handlePointerMove(e) {
      const cv = canvasRef.current;
      if (!cv) return;
      const drag = unitDragRef.current;
      if (drag) return;
      if (!itemDragRef.current && e.pointerType === "mouse") {
        const st = latestRef.current.state;
        if (!st) return;
        const { cx, cy } = getCanvasCoords(cv, e.clientX, e.clientY);
        let found = null;
        if (st.phase === "CAROUSEL" && st.carousel) {
          const hitEntry = renderer.hitTestCarouselEntry(st, cx, cy);
          hoveredCarouselIdxRef.current = hitEntry ? hitEntry.index : null;
          if (hitEntry) {
            found = {
              id: `carousel_${hitEntry.index}`,
              carouselIndex: hitEntry.index,
              champId: hitEntry.champId,
              star: 1,
              itemIds: hitEntry.itemId ? [hitEntry.itemId] : []
            };
          }
        } else if (st.phase === "COMBAT" && st.combat) {
          const u = renderer.findCombatUnitAt(st, cx, cy, false);
          if (u) found = { ...u, isCombat: true };
        } else {
          const hit = hitTestBoardOrBench(cv, e.clientX, e.clientY);
          if (hit?.area === "board" && hit.row >= 0 && hit.row < 4) {
            found = st.viewArena?.board?.[hit.row]?.[hit.col] || null;
          } else if (hit?.area === "bench" && st.self && st.self.scoutSeat === st.self.seatIndex) {
            found = st.self.bench?.[hit.slot] || null;
          }
        }
        onInspectUnit(found, { fromHover: true });
      }
    }
    function handlePointerLeave(e) {
      hoveredCarouselIdxRef.current = null;
      if (e.pointerType === "mouse" && !unitDragRef.current) {
        onInspectUnit(null, { fromHover: true });
      }
    }
    function handlePointerUp(e) {
      if (unitDragRef.current) return;
      const tc = tapCandidateRef.current;
      if (tc && e.pointerId === tc.pointerId) {
        tapCandidateRef.current = null;
        if (Math.hypot(e.clientX - tc.startX, e.clientY - tc.startY) <= 10) {
          handleTapAt(e.clientX, e.clientY);
        }
      }
    }
    return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: `canvas-wrap${isItemDragging ? " is-item-dragging" : ""}`, children: [
      state?.viewArena?.scouters?.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { id: "arenaWatcherBadge", className: "arena-watcher-badge", "aria-live": "polite", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(EyeIcon, { size: 13 }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: state.self?.scoutSeat === state.self?.seatIndex ? `\u0110ang xem nh\xE0 b\u1EA1n: ${state.viewArena.scouters.map((v) => v.name).join(", ")}` : `Ng\u01B0\u1EDDi xem: ${state.viewArena.scouters.map((v) => v.name).join(", ")}` })
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        "canvas",
        {
          id: "boardCanvas",
          ref: canvasRef,
          width: CANVAS_W,
          height: CANVAS_H,
          className: isDraggingUnit ? "dragging-unit" : "",
          onPointerDown: handlePointerDown,
          onPointerMove: handlePointerMove,
          onPointerUp: handlePointerUp,
          onPointerLeave: handlePointerLeave
        }
      )
    ] });
  }

  // src/components/ControlsStrip.jsx
  var import_react6 = __toESM(require_react(), 1);
  var import_jsx_runtime6 = __toESM(require_jsx_runtime(), 1);
  function ControlsStrip({
    state,
    byChamp,
    byOrigin,
    byClass,
    byItem,
    byRole = {},
    manifest,
    selectedItemIdx,
    draggingItemIdx,
    dropTargetItemIdx,
    overSellZone,
    sellBtnRef,
    shopGridRef,
    onBuyXp,
    onReroll,
    onToggleLock,
    onSellSelected,
    onBuyShop,
    onInspectShopDef,
    onHoverItem,
    onItemPointerDown,
    onItemKeyActivate,
    onShopPointerDown,
    suppressNextShopClickRef,
    removerMode,
    onRemoverToolClick,
    onOpenAnvil
  }) {
    const self = state?.self;
    const shop = self?.shop || [null, null, null, null, null];
    const shopCosts = self?.shopCosts || [];
    const items = self?.itemBench || [];
    const removersCount = (self?.removers ?? 0) + items.filter((id) => id === "magnetic_remover").length;
    const pendingAnvils = self?.pendingAnvils || [];
    const interest = self ? Math.min(self.maxInterest ?? 5, Math.floor((self.gold || 0) / 10)) : 0;
    const maxInterest = self?.maxInterest ?? 5;
    const winS = self?.winStreak || 0;
    const lossS = self?.lossStreak || 0;
    const streakN = Math.max(winS, lossS);
    const streakGold = streakN >= 6 ? 3 : streakN >= 4 ? 2 : streakN >= 2 ? 1 : 0;
    const xpToNext = self?.xpToNext || 0;
    const xpPct = self && self.level >= 10 ? 100 : xpToNext > 0 ? Math.max(0, Math.min(100, self.xp / xpToNext * 100)) : 0;
    const odds = self?.shopOdds || [100, 0, 0, 0, 0];
    const [goldPulsing, setGoldPulsing] = (0, import_react6.useState)(false);
    const [rerolling, setRerolling] = (0, import_react6.useState)(false);
    const prevGoldRef = (0, import_react6.useRef)(self?.gold);
    (0, import_react6.useEffect)(() => {
      if (self?.gold === void 0) {
        prevGoldRef.current = void 0;
        return;
      }
      if (prevGoldRef.current !== void 0 && prevGoldRef.current !== self.gold) {
        setGoldPulsing(true);
        const t = setTimeout(() => setGoldPulsing(false), 300);
        prevGoldRef.current = self.gold;
        return () => clearTimeout(t);
      }
      prevGoldRef.current = self.gold;
    }, [self?.gold]);
    const ownedByChamp = {};
    if (self) {
      const scan = (u) => {
        if (!u) return;
        const cur = ownedByChamp[u.champId] || { total: 0, star1: 0, star2: 0, maxStar: 1 };
        cur.total++;
        if ((u.star || 1) === 1) cur.star1++;
        else if (u.star === 2) cur.star2++;
        cur.maxStar = Math.max(cur.maxStar, u.star || 1);
        ownedByChamp[u.champId] = cur;
      };
      for (const row of self.board || []) for (const u of row) scan(u);
      for (const u of self.bench || []) scan(u);
    }
    function isPinned(cid) {
      if (!self) return false;
      const def = byChamp[cid];
      if (!def) return false;
      if (self.pinnedOrigin && def.origins.includes(self.pinnedOrigin)) return true;
      if (self.pinnedClass && def.traitClass === self.pinnedClass) return true;
      return false;
    }
    function handleRerollClick() {
      setRerolling(true);
      setTimeout(() => setRerolling(false), 240);
      onReroll();
    }
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "controls-strip", children: [
      pendingAnvils.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { id: "btnOpenAnvil", type: "button", className: "anvil-banner-btn", onClick: onOpenAnvil, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AnvilIcon, { size: 15 }),
        "\u0110ang c\xF3 ",
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("strong", { children: pendingAnvils.length }),
        " ",
        pendingAnvils[0]?.title || "\u0110e R\xE8n \u0110\u1ED3",
        " \u2014 M\u1EDF \u0111\u1EC3 ch\u1ECDn"
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "controls-top-row", children: [
        self ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { id: "shopHudBar", className: "shop-hud-bar", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "hud-gold-box", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: `hud-gold-num${goldPulsing ? " is-pulsing" : ""}`, children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(CoinIcon, { size: 15 }),
              self.gold,
              "g"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "hud-interest-pill", children: [
              "+",
              interest,
              " l\xE3i"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: `hud-streak-pill${winS > 0 ? " is-win" : lossS > 0 ? " is-loss" : ""}`, children: [
              lossS > 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(DropIcon, { size: 12 }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(FlameIcon, { size: 12 }),
              winS > 0 ? `Th\u1EAFng ${winS}` : lossS > 0 ? `Thua ${lossS}` : "0",
              streakGold > 0 ? ` (+${streakGold}g)` : ""
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "hud-slots-num", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(SwordsIcon, { size: 13 }),
              " ",
              self.usedSlots,
              "/",
              self.maxTeamSize
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "hud-xp-box", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "hud-xp-top", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("strong", { className: "hud-lv-badge", children: [
                "Lv.",
                self.level
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "hud-xp-nums", children: self.level >= 10 ? "MAX" : `${self.xp}/${xpToNext} XP` }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "hud-odds-row", children: odds.map((pct, idx) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: `hud-odd c${idx + 1}${pct === 0 ? " is-zero" : ""}`, children: [
                idx + 1,
                "g:",
                pct,
                "%"
              ] }, idx)) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "xp-bar-track", role: "progressbar", "aria-valuenow": Math.round(xpPct), "aria-valuemin": 0, "aria-valuemax": 100, "aria-label": "Ti\u1EBFn \u0111\u1ED9 kinh nghi\u1EC7m", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "xp-bar-fill", style: { width: `${xpPct}%` } }) })
          ] })
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "econ-group", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "button",
            {
              id: "btnXp",
              className: "btn btn-info",
              type: "button",
              disabled: !self || self.level >= 10 || self.gold < (self.xpCost ?? 4),
              onClick: onBuyXp,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(CrystalIcon, { size: 13 }),
                "Mua XP ",
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "gold-tag", children: [
                  self?.xpCost ?? 4,
                  "g"
                ] })
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "button",
            {
              id: "btnReroll",
              className: "btn btn-warn",
              type: "button",
              disabled: !self || (self.freeRerolls || 0) <= 0 && self.gold < 2,
              onClick: handleRerollClick,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(RefreshIcon, { size: 13 }),
                "\u0110\u1ED5i",
                " ",
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { id: "rerollCost", className: "gold-tag", children: self?.freeRerolls > 0 ? `\xD7${self.freeRerolls}` : "2g" })
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { id: "btnLock", className: "btn btn-secondary", type: "button", onClick: onToggleLock, children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(LockIcon, { locked: Boolean(self?.shopLocked), size: 13 }),
            self?.shopLocked ? "M\u1EDF" : "Kh\xF3a"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "button",
            {
              id: "btnSellHint",
              ref: sellBtnRef,
              className: `btn btn-danger-outline${overSellZone ? " sell-zone-active" : ""}`,
              type: "button",
              "data-sell-zone": "true",
              onClick: onSellSelected,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(CoinIcon, { size: 13 }),
                "B\xE1n [E]"
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "div",
        {
          id: "shopGrid",
          ref: shopGridRef,
          className: `shop-grid${overSellZone ? " sell-zone-active" : ""}${rerolling ? " is-rerolling" : ""}`,
          "data-sell-zone": "true",
          children: shop.map((cid, i) => {
            const def = cid ? byChamp[cid] : null;
            if (!def) {
              return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "shop-card empty", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "muted", children: self ? "\u0110\xE3 mua" : `\xD4 ${i + 1}` }) }, i);
            }
            const pinned = isPinned(cid);
            const owned = ownedByChamp[cid] || { total: 0, star1: 0, star2: 0 };
            const cost = shopCosts[i] ?? def.cost;
            const willStar3 = owned.star2 >= 2 && owned.star1 >= 2;
            const willStar2 = !willStar3 && owned.star1 >= 2;
            const hasCopy = owned.total > 0;
            const unaffordable = Boolean(self && (self.gold || 0) < cost);
            const origNames = def.origins.map((o) => byOrigin[o]?.displayName || o).join(" \xB7 ");
            const clsName = byClass[def.traitClass]?.displayName || def.traitClass;
            const mobSrc = manifest.mobs?.[cid] || "";
            return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
              "div",
              {
                "data-cost": cost,
                "data-shop-slot": i,
                "data-champ-id": cid,
                className: `shop-card${pinned ? " pinned" : ""}${willStar3 ? " upgrade-3" : willStar2 ? " upgrade-2" : hasCopy ? " owned" : ""}${unaffordable ? " unaffordable" : ""}`,
                onMouseEnter: () => onInspectShopDef(def),
                onMouseLeave: () => onInspectShopDef(null, def.id),
                onPointerDown: (e) => onShopPointerDown(e, i, cid, mobSrc),
                onClick: () => {
                  if (suppressNextShopClickRef.current) return;
                  onBuyShop(i);
                },
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "shop-info-btn",
                      "aria-label": `Xem chi ti\u1EBFt ${def.displayName}`,
                      onClick: (ev) => {
                        ev.stopPropagation();
                        onInspectShopDef(def);
                      },
                      children: "?"
                    }
                  ),
                  mobSrc ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("img", { className: "pixel-art shop-portrait", src: mobSrc, alt: def.displayName }) : null,
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "shop-info", children: [
                    willStar3 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "shop-owned-tag star3", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(StarIcon, { size: 11 }),
                      " L\xCAN 3\u2605 (C\xF3 \xD7",
                      owned.total,
                      ")"
                    ] }) : willStar2 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "shop-owned-tag star2", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(StarIcon, { size: 11 }),
                      " L\xCAN 2\u2605 (C\xF3 \xD7",
                      owned.total,
                      ")"
                    ] }) : hasCopy ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "shop-owned-tag", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(CheckIcon, { size: 11 }),
                      " \u0110ang c\xF3 \xD7",
                      owned.total
                    ] }) : null,
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "shop-traits shop-origin-line", children: origNames }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "shop-traits shop-class-line", children: clsName }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "shop-skill-line", children: def.skillName })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "shop-head-bar", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "shop-name", children: [
                      pinned ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(PinIcon, { size: 11 }) : null,
                      " ",
                      def.displayName
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "shop-cost", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(CoinIcon, { size: 11 }),
                      " ",
                      cost,
                      "g"
                    ] })
                  ] })
                ]
              },
              `${i}_${cid}`
            );
          })
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "items-section", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "items-header", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
            "Kho \u0110\u1ED3 ",
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "muted", children: "(K\xE9o l\xEAn t\u01B0\u1EDBng \u0111\u1EC3 l\u1EAFp/gh\xE9p \xB7 K\xE9o 2 m\u1EA3nh \u0111\u1EC3 gh\xE9p/r\xE8n)" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "button",
            {
              id: "btnRemoverTool",
              type: "button",
              className: `btn-mini remover-tool-btn${removerMode ? " active" : ""}`,
              "aria-pressed": removerMode,
              onClick: onRemoverToolClick,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(RemoverIcon, { size: 12 }),
                "K\xECm Th\xE1o \u0110\u1ED3: ",
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("strong", { children: [
                  "\xD7",
                  removersCount
                ] }),
                removerMode ? " (Ch\u1ECDn t\u01B0\u1EDBng)" : ""
              ]
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { id: "itemBench", className: "item-bench", children: items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "muted", children: "Ch\u01B0a c\xF3 trang b\u1ECB trong kho" }) : items.map((id, idx) => {
          const def = byItem[id];
          const info = manifest.items?.[id];
          const cls = [
            "item-slot",
            info?.glint ? "glint" : "",
            selectedItemIdx === idx ? "selected" : "",
            draggingItemIdx === idx ? "dragging-source" : "",
            dropTargetItemIdx === idx ? "drop-target" : ""
          ].filter(Boolean).join(" ");
          return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "div",
            {
              className: cls,
              role: "button",
              tabIndex: 0,
              "data-item-idx": idx,
              "data-item-id": id,
              "aria-label": def?.displayName || id,
              onMouseEnter: () => onHoverItem(id),
              onMouseLeave: () => onHoverItem(null, id),
              onPointerDown: (e) => onItemPointerDown(e, idx, id, info?.src || ""),
              onKeyDown: (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onItemKeyActivate(idx, id);
                }
              },
              children: info?.src ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("img", { className: "pixel-art", src: info.src, alt: def?.displayName || id }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: (def?.displayName || id).slice(0, 4) })
            },
            `${idx}_${id}`
          );
        }) })
      ] })
    ] });
  }

  // src/components/RightPanel.jsx
  var import_react7 = __toESM(require_react(), 1);

  // src/constants/roles.js
  function getRoleMeta(rolesByKey, roleKey) {
    const def = rolesByKey?.[roleKey] || null;
    if (!roleKey && !def) {
      return {
        group: "SPECIALIST",
        shortLabel: "\u0110\u1EB7c Th\xF9",
        fullLabel: "\u0110\u1EB7c Th\xF9",
        dmgLabel: "H\u1ED7n H\u1EE3p",
        color: "#c084fc",
        passive: "C\u01A1 ch\u1EBF chi\u1EBFn \u0111\u1EA5u \u0111\u1EB7c bi\u1EC7t."
      };
    }
    const key = String(roleKey || "");
    let group = "SPECIALIST";
    let shortLabel = "\u0110\u1EB7c Th\xF9";
    let color = "#c084fc";
    if (key.startsWith("TANK_")) {
      group = "TANK";
      shortLabel = "\u0110\u1EE1 \u0110\xF2n";
      color = "#60a5fa";
    } else if (key.startsWith("FIGHTER_")) {
      group = "FIGHTER";
      shortLabel = "\u0110\u1EA5u S\u0129";
      color = "#fb923c";
    } else if (key.startsWith("ASSASSIN_")) {
      group = "ASSASSIN";
      shortLabel = "S\xE1t Th\u1EE7";
      color = "#f472b6";
    } else if (key.startsWith("MARKSMAN_")) {
      group = "MARKSMAN";
      shortLabel = "X\u1EA1 Th\u1EE7";
      color = "#4ade80";
    } else if (key.startsWith("CASTER_")) {
      group = "CASTER";
      shortLabel = "Thu\u1EADt S\u01B0";
      color = "#38bdf8";
    }
    const dmgLabel = key.endsWith("_AP") ? "Ph\xE9p" : key.endsWith("_HYBRID") ? "H\u1ED7n H\u1EE3p" : "V\u1EADt L\xED";
    const parts = [];
    if (def) {
      if (def.manaPerAttack > 0) parts.push(`+${def.manaPerAttack} NL/\u0111\xF2n`);
      if (def.isTank) parts.push("+5 NL khi b\u1ECB \u0111\xE1nh, d\u1EC5 b\u1ECB nh\u1EAFm");
      if (def.passiveManaRegen > 0) parts.push(`+${def.passiveManaRegen} NL/s`);
      if (def.bonusAttackSpeed > 0) parts.push(`+${Math.round(def.bonusAttackSpeed * 100)}% T\u1ED1c \u0111\xE1nh`);
      if (def.targetPriority < 0) parts.push("\xCDt b\u1ECB nh\u1EAFm m\u1EE5c ti\xEAu");
    }
    return {
      group,
      shortLabel,
      fullLabel: def?.displayName || `${shortLabel} ${dmgLabel}`,
      dmgLabel,
      color,
      passive: parts.join(" \xB7 ") || "C\u01A1 ch\u1EBF n\u0103ng l\u01B0\u1EE3ng & l\u1ED1i \u0111\xE1nh ri\xEAng"
    };
  }

  // src/components/RightPanel.jsx
  var import_jsx_runtime7 = __toESM(require_jsx_runtime(), 1);
  var ALPHA_SKILL_BONUS = {
    cow: "H\u1ED3i m\xE1u k\u1EF9 n\u0103ng +25%.",
    chicken: "K\u1EF9 n\u0103ng c\u1ED9ng th\xEAm +25% AD v\xE0 +10% T\u1ED1c \u0110\xE1nh cho h\xE0o quang.",
    sheep: "L\xE1 ch\u1EAFn k\u1EF9 n\u0103ng +20% v\xE0 \u0111\xF2n c\u01B0\u1EDDng h\xF3a g\xE2y th\xEAm +25% ST ph\xE9p.",
    wolf: "C\u1EE9 m\u1ED7i 2 l\u1EA7n tung chi\xEAu (thay v\xEC 3) k\xEDch ho\u1EA1t qu\xE9t AOE & h\u1ED3i m\xE1u +30%.",
    ocelot: "S\xE1t th\u01B0\u01A1ng Ch\u1EA3y M\xE1u t\u1EEB \u0111\xF2n \u0111\xE1nh t\u0103ng +30%.",
    rabbit: "K\u1EF9 n\u0103ng c\u01B0\u1EDDng h\xF3a 4 \u0111\xF2n \u0111\xE1nh (thay v\xEC 3).",
    armadillo: "Gi\u1EA3m 35% s\xE1t th\u01B0\u01A1ng nh\u1EADn (thay v\xEC 20%) v\xE0 v\u1EE5 n\u1ED5 cu\u1ED1i +35% ST.",
    turtle: "T\u0103ng +65 Gi\xE1p/KP (thay v\xEC +50) v\xE0 h\u1ED3i m\xE1u k\u1EF9 n\u0103ng +25%.",
    camel: "S\xE1t th\u01B0\u01A1ng k\u1EF9 n\u0103ng +25% v\xE0 gi\u1EADm cho\xE1ng m\u1ED7i 2 l\u1EA7n tung chi\xEAu (thay v\xEC 3).",
    panda: "L\xE1 ch\u1EAFn & s\xE1t th\u01B0\u01A1ng k\u1EF9 n\u0103ng +25%.",
    tiger: "S\xE1t th\u01B0\u01A1ng ch\xE9m k\u1EF9 n\u0103ng t\u0103ng +25%.",
    lion: "L\xE1 ch\u1EAFn, c\xFA \u0111\u1EADp v\xE0 s\xF3ng xung k\xEDch t\u0103ng +25%.",
    mammoth: "S\xE1t th\u01B0\u01A1ng ph\xE9p n\u1ED9i t\u1EA1i & v\u1EE5 n\u1ED5 Giai \u0110o\u1EA1n 2 t\u0103ng +25%."
  };
  var ITEM_CAT_LABELS = {
    COMPONENT: "M\u1EA3nh trang b\u1ECB",
    COMPLETED: "Trang b\u1ECB ho\xE0n ch\u1EC9nh",
    EMBLEM: "\u1EA4n T\u1ED9c / H\u1EC7",
    ARTIFACT: "C\u1ED5 v\u1EADt (Artifact)",
    GOLDEN_SWINE: "B\xE1u v\u1EADt Ho\xE0ng Kim",
    TACTICIAN: "V\u01B0\u01A1ng mi\u1EC7n Chi\u1EBFn Thu\u1EADt Gia",
    CONSUMABLE: "V\u1EADt ph\u1EA9m ti\xEAu hao"
  };
  function formatKillStackInfo(hoveredUnit) {
    if (!hoveredUnit) return null;
    const id = hoveredUnit.champId;
    const apStacks = hoveredUnit.permanentApStacks || 0;
    const adStacks = hoveredUnit.permanentAdStacks || 0;
    const ratStacks = hoveredUnit.ratKillStacks || 0;
    if (id === "cod") {
      return `T\xEDch l\u0169y h\u1EA1 g\u1EE5c v\u0129nh vi\u1EC5n: ${adStacks} l\u1EA7n (+${adStacks}% AD)`;
    }
    if (id === "glare") {
      return `T\xEDch l\u0169y h\u1EA1 g\u1EE5c v\u0129nh vi\u1EC5n: ${apStacks} l\u1EA7n (+${apStacks}% AP)`;
    }
    if (id === "komodo_dragon") {
      return `T\xEDch l\u0169y h\u1EA1 g\u1EE5c v\u0129nh vi\u1EC5n: ${apStacks} l\u1EA7n (+${Math.round(apStacks * 1.5)}% AP sau n\u1ED9i t\u1EA1i)`;
    }
    if (id === "rat") {
      const pct = Number((ratStacks * 1.5).toFixed(1));
      return `T\xEDch l\u0169y h\u1EA1 g\u1EE5c v\u0129nh vi\u1EC5n: ${ratStacks} l\u1EA7n (+${pct}% AD)`;
    }
    if (id === "vulture") {
      const emp = hoveredUnit.vultureEmpowerLeft || 0;
      return hoveredUnit.isCombat ? `C\u01B0\u1EDDng h\xF3a h\u1EA1 g\u1EE5c trong tr\u1EADn: c\xF2n ${emp} \u0111\xF2n \u0111\xE1nh (+125% AS)` : "H\u1EA1 g\u1EE5c trong giao tranh c\u01B0\u1EDDng h\xF3a th\xEAm +1 \u0111\xF2n \u0111\xE1nh";
    }
    return null;
  }
  function formatDynamicSkillDesc(hoveredUnit, rawText) {
    if (!rawText || !hoveredUnit) return rawText || "";
    if (hoveredUnit.champId === "cod") {
      const s = hoveredUnit.permanentAdStacks || 0;
      return rawText.replace(/\(\+0% AD\)/g, `(+${s}% AD)`);
    }
    if (hoveredUnit.champId === "glare") {
      const s = hoveredUnit.permanentApStacks || 0;
      return rawText.replace(/\(\+0%\)/g, `(+${s}%)`);
    }
    if (hoveredUnit.champId === "komodo_dragon") {
      const s = hoveredUnit.permanentApStacks || 0;
      return rawText.replace(/\(\+0%\)/g, `(+${Math.round(s * 1.5)}% \xB7 ${s} h\u1EA1 g\u1EE5c)`);
    }
    if (hoveredUnit.champId === "rat") {
      const s = hoveredUnit.ratKillStacks || 0;
      const pct = Number((s * 1.5).toFixed(1));
      return rawText.replace(/\(0 cộng dồn\)/g, `(${s} c\u1ED9ng d\u1ED3n \xB7 +${pct}% AD)`);
    }
    return rawText;
  }
  function formatItemStats(it) {
    if (!it) return [];
    const stats = [];
    if (it.hp) stats.push(`+${it.hp} HP`);
    if (it.ad) stats.push(`+${it.ad}% AD`);
    if (it.ap) stats.push(`+${it.ap}% AP`);
    if (it.as) stats.push(`+${it.as}% AS`);
    if (it.armor) stats.push(`+${it.armor} Gi\xE1p`);
    if (it.mr) stats.push(`+${it.mr} Kh\xE1ng ph\xE9p`);
    if (it.crit) stats.push(`+${it.crit}% Ch\xED m\u1EA1ng`);
    if (it.manaRegen) stats.push(`+${it.manaRegen} NL/s`);
    if (it.omnivamp) stats.push(`+${it.omnivamp}% H\xFAt m\xE1u`);
    if (it.dmgAmp) stats.push(`+${it.dmgAmp}% Khu\u1EBFch \u0111\u1EA1i ST`);
    if (it.durability) stats.push(`+${it.durability}% Ch\u1ED1ng ch\u1ECBu`);
    return stats;
  }
  function RightPanel({
    state,
    byChamp,
    byOrigin,
    byClass,
    byItem,
    byAugment = {},
    byRole = {},
    itemsList = [],
    manifest,
    costColors,
    hoveredTrait,
    hoveredItemId,
    hoveredUnit,
    hoveredShopDef,
    onClearInspect,
    onUseRemover,
    onScout
  }) {
    const standings = state?.standings || [];
    const combat = state?.combat;
    const [inspectedAug, setInspectedAug] = (0, import_react7.useState)(null);
    const AUG_TIER_LABELS = {
      SILVER: "B\u1EA1c",
      GOLD: "V\xE0ng",
      PRISMATIC: "Kim C\u01B0\u01A1ng"
    };
    function renderInspectorBody() {
      if (hoveredTrait) {
        const t = hoveredTrait;
        const src = manifest.traits?.[t.key];
        const ownedIds = /* @__PURE__ */ new Set();
        if (state?.self?.board) {
          for (const row of state.self.board) {
            for (const u of row) if (u) ownedIds.add(u.champId);
          }
        }
        if (state?.self?.bench) {
          for (const u of state.self.bench) if (u) ownedIds.add(u.champId);
        }
        const traitChamps = Object.values(byChamp).filter(
          (c) => c && c.id !== "ocean_coral" && c.id !== "iron_golem" && (t.isOrigin ? (c.origins || []).includes(t.key) : c.traitClass === t.key)
        ).sort((a, b) => a.cost - b.cost || a.displayName.localeCompare(b.displayName));
        return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-head", children: [
            src ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "img",
              {
                className: "pixel-art inspector-portrait",
                style: { borderColor: t.tier > 0 ? "#f5c451" : "#2a3a54" },
                src,
                alt: ""
              }
            ) : null,
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { style: { color: t.tier > 0 ? "#f5c451" : "#e6edf7" }, children: t.def.displayName }),
                " ",
                "(",
                t.count,
                ")"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "muted", children: [
                t.isOrigin ? "T\u1ED9c" : "H\u1EC7",
                " \xB7 M\u1ED1c:",
                " ",
                (t.def.breakpoints || []).map((bp, i) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_react7.default.Fragment, { children: [
                  i > 0 ? " / " : "",
                  t.count >= bp ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { style: { color: "#f5c451" }, children: bp }) : bp
                ] }, bp))
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: { fontSize: "11.5px", lineHeight: 1.45 }, children: t.def.description || "" }),
          traitChamps.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "trait-champs-section", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "trait-champs-title", children: [
              "T\u01B0\u1EDBng thu\u1ED9c ",
              t.isOrigin ? "T\u1ED9c" : "H\u1EC7",
              " (",
              traitChamps.length,
              "):"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "trait-champs-list", children: traitChamps.map((c) => {
              const cSrc = manifest.mobs?.[c.id];
              const isOwned = ownedIds.has(c.id);
              return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
                "span",
                {
                  "data-cost": c.cost,
                  className: `trait-champ-chip${isOwned ? " is-owned" : ""}`,
                  children: [
                    cSrc ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("img", { className: "pixel-art", src: cSrc, alt: "" }) : null,
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "trait-champ-name", children: c.displayName }),
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "trait-champ-cost", children: [
                      c.cost,
                      "g"
                    ] }),
                    isOwned ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "trait-champ-own", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(CheckIcon, { size: 11 }) }) : null
                  ]
                },
                c.id
              );
            }) })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "muted", style: { marginTop: 4 }, children: "Click \u0111\u1EC3 Ghim & \u0111\xE1nh d\u1EA5u t\u01B0\u1EDBng tr\xEAn s\xE2n/shop" })
        ] });
      }
      if (hoveredItemId && byItem[hoveredItemId]) {
        const it = byItem[hoveredItemId];
        const src = manifest.items?.[hoveredItemId]?.src;
        const stats = formatItemStats(it);
        const recipeNames = Array.isArray(it.recipe) ? it.recipe.map((rid) => byItem[rid]?.displayName || rid).join(" + ") : "";
        const benchIds = state?.self?.itemBench || [];
        const benchCounts = {};
        for (const bid of benchIds) benchCounts[bid] = (benchCounts[bid] || 0) + 1;
        const possibleRecipes = itemsList.filter((cand) => Array.isArray(cand.recipe) && cand.recipe.includes(hoveredItemId)).map((cand) => {
          const otherId = cand.recipe[0] === hoveredItemId ? cand.recipe[1] : cand.recipe[0];
          const canCraft = otherId === hoveredItemId ? (benchCounts[otherId] || 0) >= 2 : (benchCounts[otherId] || 0) >= 1;
          return { result: cand, otherId, canCraft };
        }).sort((a, b) => Number(b.canCraft) - Number(a.canCraft));
        return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-head", children: [
            src ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("img", { className: "pixel-art inspector-portrait", src, alt: "" }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { style: { color: "#f5c451" }, children: it.displayName }) }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "muted", children: ITEM_CAT_LABELS[it.category] || it.category })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { children: stats.join(" \xB7 ") || "V\u1EADt ph\u1EA9m hi\u1EC7u \u1EE9ng \u0111\u1EB7c bi\u1EC7t" }),
          recipeNames ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "muted", style: { marginTop: 3 }, children: [
            "Gh\xE9p t\u1EEB: ",
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: recipeNames })
          ] }) : null,
          it.passive ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "inspector-item-desc", children: it.passive }) : null,
          hoveredItemId === "alpha_mark" ? (() => {
            const ownedUnits = [];
            for (const row of state?.self?.board || []) {
              for (const u of row || []) if (u) ownedUnits.push(u);
            }
            for (const u of state?.self?.bench || []) if (u) ownedUnits.push(u);
            const currentAlpha = ownedUnits.find((u) => u.isAlphaWildlife);
            const wildCount = state?.self?.traits?.originCounts?.WILDLIFE || 0;
            const ownedWildIds = [...new Set(
              ownedUnits.filter((u) => {
                const d = byChamp[u.champId];
                return (d?.origins || []).includes("WILDLIFE") || (u.itemIds || []).some((id) => byItem[id]?.emblemOrigin === "WILDLIFE");
              }).map((u) => u.champId)
            )];
            const previewIds = ownedWildIds.length > 0 ? ownedWildIds : Object.keys(ALPHA_SKILL_BONUS);
            return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-alpha-box", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "inspector-alpha-title", children: "\u2605 T\xE1c d\u1EE5ng D\u1EA5u \u1EA4n \u0110\u1EA7u \u0110\xE0n (Buff \u2014 kh\xF4ng chi\u1EBFm \xF4 \u0111\u1ED3)" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
                "\u2022 Buff chung: ",
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: "+15% Khu\u1EBFch \u0110\u1EA1i ST" }),
                " & ",
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: "+1.5 N\u0103ng L\u01B0\u1EE3ng/gi\xE2y" }),
                "."
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
                "\u2022 D\xF9ng l\xEAn t\u01B0\u1EDBng \u0110VHD \u0111\u1EC3 g\u1EAFn buff, d\u1EA5u \u1EA5n ",
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: "t\u1EF1 ho\xE0n tr\u1EA3 l\u1EA1i Kho" }),
                " (ch\u1EC9 1 t\u01B0\u1EDBng gi\u1EEF c\xF9ng l\xFAc)."
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
                "\u2022 Tr\u1EA1ng th\xE1i:",
                " ",
                wildCount < 3 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { style: { color: "#fb7185" }, children: [
                  "C\u1EA7n m\u1ED1c 3 \u0110VHD (hi\u1EC7n c\xF3 ",
                  wildCount,
                  ")"
                ] }) : currentAlpha ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("strong", { style: { color: "#fde68a" }, children: [
                  "\u0110ang phong: ",
                  byChamp[currentAlpha.champId]?.displayName || currentAlpha.champId
                ] }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "muted", children: "Ch\u01B0a ch\u1ECDn t\u01B0\u1EDBng \u0110\u1EA7u \u0110\xE0n \u2014 h\xE3y k\xE9o v\xE0o 1 t\u01B0\u1EDBng \u0110VHD" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: { marginTop: 4, fontWeight: 700, color: "#fde68a" }, children: ownedWildIds.length > 0 ? "C\u01B0\u1EDDng h\xF3a ri\xEAng \u0110VHD \u0111ang c\xF3:" : "C\u01B0\u1EDDng h\xF3a k\u1EF9 n\u0103ng ri\xEAng theo t\u01B0\u1EDBng:" }),
              previewIds.map((cid) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "muted", style: { fontSize: 11.5 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("strong", { style: { color: "var(--text-bright)" }, children: [
                  byChamp[cid]?.displayName || cid,
                  ":"
                ] }),
                " ",
                ALPHA_SKILL_BONUS[cid] || "Nh\u1EADn +15% Khu\u1EBFch \u0110\u1EA1i ST & +1.5 NL/gi\xE2y."
              ] }, cid))
            ] });
          })() : null,
          possibleRecipes.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-recipes-section", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-recipes-title", children: [
              "C\xF3 th\u1EC3 gh\xE9p th\xE0nh (",
              possibleRecipes.length,
              "):"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "inspector-recipes-list", children: possibleRecipes.map(({ result, otherId, canCraft }) => {
              const otherDef = byItem[otherId];
              const otherSrc = manifest.items?.[otherId]?.src;
              const resSrc = manifest.items?.[result.id]?.src;
              const resStats = formatItemStats(result);
              return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
                "div",
                {
                  className: `inspector-recipe-row${canCraft ? " can-craft" : ""}`,
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "recipe-top", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "recipe-pair", children: [
                        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "+" }),
                        otherSrc ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("img", { className: "pixel-art", src: otherSrc, alt: "" }) : null,
                        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: otherDef?.displayName || otherId }),
                        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u2192" }),
                        resSrc ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("img", { className: "pixel-art", src: resSrc, alt: "" }) : null,
                        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { style: { color: "#f5c451" }, children: result.displayName })
                      ] }),
                      canCraft ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "recipe-badge", children: "\u2713 C\xF3 s\u1EB5n" }) : null
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "recipe-effect", children: [
                      resStats.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { style: { color: "#93c5fd" }, children: [
                        resStats.join(" \xB7 "),
                        " \u2014 "
                      ] }) : null,
                      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: result.passive || "" })
                    ] })
                  ]
                },
                result.id
              );
            }) })
          ] }) : null
        ] });
      }
      if (hoveredUnit && byChamp[hoveredUnit.champId]) {
        const def = byChamp[hoveredUnit.champId];
        const origs = def.origins.map((o) => byOrigin[o]?.displayName || o).join(", ");
        const cls = byClass[def.traitClass]?.displayName || def.traitClass;
        const roleMeta = getRoleMeta(byRole, def.role);
        const src = manifest.mobs?.[hoveredUnit.champId];
        const items = hoveredUnit.itemIds || [];
        const star = hoveredUnit.star || 1;
        const rawSkillText = def.skillDescByStar?.[String(star)] || def.skillDesc || "";
        const skillText = formatDynamicSkillDesc(hoveredUnit, rawSkillText);
        const stackSummary = formatKillStackInfo(hoveredUnit);
        const hpScale = star === 1 ? 1 : star === 2 ? 1.8 : 3.24;
        const adScale = star === 1 ? 1 : star === 2 ? 1.5 : 2.25;
        let calcHp = Math.round((def.hp || 0) * hpScale);
        let calcAdPct = 0;
        let calcApPct = 0;
        let calcAsPct = 0;
        let calcArmor = def.armor || 0;
        let calcMr = def.mr || 0;
        let calcCrit = 25;
        let calcRange = def.range || 1;
        for (const id of items) {
          const it = byItem[id];
          if (!it) continue;
          calcHp += it.hp || 0;
          calcAdPct += it.ad || 0;
          calcApPct += it.ap || 0;
          calcAsPct += it.as || 0;
          calcArmor += it.armor || 0;
          calcMr += it.mr || 0;
          calcCrit += it.crit || 0;
          if (id === "fishbones") calcRange += 2;
          if (id === "rapid_firecannon") calcRange += 1;
        }
        const permAdMult = 1 + 0.01 * (hoveredUnit.permanentAdStacks || 0) + 0.015 * (hoveredUnit.ratKillStacks || 0);
        const calcAd = Math.round((def.ad || 0) * adScale * permAdMult * (1 + calcAdPct / 100));
        let calcAp = 100 + calcApPct + (hoveredUnit.permanentApStacks || 0);
        if (hoveredUnit.champId === "komodo_dragon") {
          calcAp = 100 + (calcAp - 100) * 1.5 + 50;
        }
        calcAp = Math.round(calcAp);
        const calcAs = Number(((def.as || 0.7) * (1 + calcAsPct / 100)).toFixed(2));
        const isCombat = Boolean(hoveredUnit.isCombat);
        const combatTarget = isCombat && hoveredUnit.currentTargetId ? [...state?.combat?.homeUnits || [], ...state?.combat?.awayUnits || []].find((u) => u.id === hoveredUnit.currentTargetId) : null;
        const maxHp = Math.round(hoveredUnit.maxHp ?? calcHp);
        const hp = Math.max(0, Math.round(hoveredUnit.hp ?? maxHp));
        const shield = Math.max(0, Math.round(hoveredUnit.shield ?? 0));
        const maxMana = Math.round(hoveredUnit.maxMana ?? def.maxMana ?? 0);
        const mana = Math.max(0, Math.round(hoveredUnit.mana ?? def.startMana ?? 0));
        const ad = hoveredUnit.ad ?? calcAd;
        const ap = hoveredUnit.ap ?? calcAp;
        const as = hoveredUnit.as ?? calcAs;
        const armor = hoveredUnit.armor ?? calcArmor;
        const mr = hoveredUnit.mr ?? calcMr;
        const critChance = hoveredUnit.critChance ?? Math.min(100, calcCrit);
        const range = hoveredUnit.range ?? calcRange;
        const hpPct = maxHp > 0 ? Math.max(0, Math.min(100, hp / maxHp * 100)) : 100;
        const shieldPct = maxHp > 0 && shield > 0 ? Math.min(100 - hpPct, shield / maxHp * 100) : 0;
        const manaPct = maxMana > 0 ? Math.max(0, Math.min(100, mana / maxMana * 100)) : 0;
        const carouselClaimed = hoveredUnit.isCarousel && hoveredUnit.claimedBySeat !== null && hoveredUnit.claimedBySeat !== void 0 && hoveredUnit.claimedBySeat >= 0;
        return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-head", style: { justifyContent: "space-between" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, minWidth: 0 }, children: [
              src ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "img",
                {
                  className: "pixel-art inspector-portrait",
                  style: { borderColor: costColors[def.cost] },
                  src,
                  alt: ""
                }
              ) : null,
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { minWidth: 0 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("strong", { style: { color: costColors[def.cost] }, children: [
                    def.displayName,
                    " ",
                    "\u2605".repeat(star)
                  ] }),
                  " ",
                  "(",
                  def.cost,
                  "g)"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "muted", children: [
                  origs,
                  " \xB7 ",
                  cls
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-role-row", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "role-badge", style: { borderColor: roleMeta.color, color: roleMeta.color }, children: [
                    roleMeta.shortLabel,
                    " \xB7 ",
                    roleMeta.dmgLabel
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "muted", children: roleMeta.passive })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-badges", children: [
              hoveredUnit.isAlphaWildlife ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "live-pill alpha", title: "\u0110\u1EA7u \u0110\xE0n \u0110\u1ED9ng V\u1EADt Hoang D\xE3", children: "\u2605 \u0110\u1EA6U \u0110\xC0N" }) : null,
              carouselClaimed ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "live-pill", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(CheckIcon, { size: 11 }),
                " ",
                hoveredUnit.claimedByName || "\u0110\xE3 l\u1EA5y"
              ] }) : null,
              hoveredUnit.isPinned && onClearInspect ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "button",
                {
                  type: "button",
                  className: "btn-mini",
                  "aria-label": "\u0110\xF3ng soi chi ti\u1EBFt",
                  onClick: onClearInspect,
                  children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(CloseIcon, { size: 11 })
                }
              ) : null
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-bars", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "live-bar-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "live-bar-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(HeartIcon, { size: 12 }),
                " ",
                hp,
                "/",
                maxHp,
                shield > 0 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("strong", { style: { color: "var(--gold-bright)" }, children: [
                  " (+",
                  shield,
                  ")"
                ] }) : null
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "live-bar-track is-segmented", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                  "div",
                  {
                    className: `live-bar-hp${hoveredUnit.isHome === false ? " enemy" : ""}`,
                    style: { width: `${hpPct}%` }
                  }
                ),
                shieldPct > 0 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "live-bar-shield", style: { width: `${shieldPct}%` } }) : null
              ] })
            ] }),
            maxMana > 0 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "live-bar-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "live-bar-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(CrystalIcon, { size: 12 }),
                " ",
                mana,
                "/",
                maxMana
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "live-bar-track", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "live-bar-mana", style: { width: `${manaPct}%` } }) })
            ] }) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-stats-grid", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SwordsIcon, { size: 12 }),
              " AD: ",
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: ad })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SparkIcon, { size: 12 }),
              " AP: ",
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("strong", { children: [
                ap,
                "%"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(BoltIcon, { size: 12 }),
              " AS: ",
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: as })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(ShieldIcon, { size: 12 }),
              " Gi\xE1p: ",
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: armor })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              "KP: ",
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: mr })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(TargetIcon, { size: 12 }),
              " T\u1EA7m: ",
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: range })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              "CM: ",
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("strong", { children: [
                critChance,
                "%"
              ] })
            ] }),
            hoveredUnit.manaLocked ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { style: { color: "#f59e0b" }, children: [
              "Kh\xF3a mana",
              hoveredUnit.storedManaRegen > 0 ? ` (tr\u1EEF +${hoveredUnit.storedManaRegen})` : ""
            ] }) : null,
            hoveredUnit.stunned ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { color: "var(--teal)" }, children: "\u0110ang cho\xE1ng" }) : null,
            combatTarget ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { style: { color: "var(--hp-enemy-bright, #fb7185)" }, children: [
              "\u0110ang nh\u1EAFm: ",
              combatTarget.name
            ] }) : null
          ] }),
          isCombat ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-combat-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SwordsIcon, { size: 12 }),
              " G\xE2y ST: ",
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: hoveredUnit.damageDealt || 0 })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(ShieldIcon, { size: 12 }),
              " Ch\u1ECBu: ",
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: hoveredUnit.damageTaken || 0 })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(HeartIcon, { size: 12 }),
              " H\u1ED3i: ",
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: hoveredUnit.healingDone || 0 })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SparkIcon, { size: 12 }),
              " Chi\xEAu: ",
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: hoveredUnit.castCount || 0 })
            ] })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            "Chi\xEAu: ",
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { style: { color: "var(--teal)" }, children: def.skillName })
          ] }),
          hoveredUnit.isAlphaWildlife ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-alpha-box", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "inspector-alpha-title", children: "\u2605 Buff \u0110\u1EA7u \u0110\xE0n (Kh\xF4ng t\u1ED1n \xF4 trang b\u1ECB)" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { children: "+15% Khu\u1EBFch \u0110\u1EA1i ST \xB7 +1.5 N\u0103ng L\u01B0\u1EE3ng/gi\xE2y" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { children: ALPHA_SKILL_BONUS[hoveredUnit.champId] || "C\u01B0\u1EDDng h\xF3a to\xE0n di\u1EC7n t\u1EEB D\u1EA5u \u1EA4n \u0110\u1EA7u \u0110\xE0n." })
          ] }) : (def.origins || []).includes("WILDLIFE") || items.some((id) => byItem[id]?.emblemOrigin === "WILDLIFE") ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "muted", style: { fontSize: 11.5, marginTop: 3 }, children: [
            "N\u1EBFu phong \u0110\u1EA7u \u0110\xE0n: +15% K\u0110ST, +1.5 NL/s \u2014 ",
            ALPHA_SKILL_BONUS[hoveredUnit.champId] || "\xE1p d\u1EE5ng buff \u0110VHD."
          ] }) : null,
          stackSummary ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "inspector-stack-pill", children: stackSummary }) : null,
          skillText ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "inspector-skill-desc", children: skillText }) : null,
          items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "muted", style: { marginTop: 4 }, children: "Trang b\u1ECB: Ch\u01B0a c\xF3" }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-items-list", children: [
            items.map((id, idx) => {
              const itDef = byItem[id];
              const itSrc = manifest.items?.[id]?.src;
              const itStats = formatItemStats(itDef);
              return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-item-detail", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-item-title", children: [
                  itSrc ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("img", { className: "pixel-art", src: itSrc, alt: "" }) : null,
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { style: { color: "var(--gold-bright)" }, children: itDef?.displayName || id }),
                  itStats.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "muted", children: [
                    "(",
                    itStats.join(", "),
                    ")"
                  ] }) : null
                ] }),
                itDef?.passive ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "inspector-item-passive", children: itDef.passive }) : null
              ] }, `${idx}_${id}`);
            }),
            !isCombat && !hoveredUnit.isCarousel && hoveredUnit.uid && state?.phase === "PLANNING" && state?.self?.scoutSeat === state?.self?.seatIndex && ((state.self.removers ?? 0) > 0 || (state.self.itemBench || []).includes("magnetic_remover")) && onUseRemover ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
              "button",
              {
                type: "button",
                className: "btn btn-secondary remover-inline-btn",
                onClick: () => onUseRemover(hoveredUnit.uid),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(RemoverIcon, { size: 13 }),
                  " G\u1EE1 to\xE0n b\u1ED9 trang b\u1ECB (",
                  state.self.removers ?? 0,
                  " K\xECm)"
                ]
              }
            ) : null
          ] })
        ] });
      }
      if (hoveredShopDef) {
        const d = hoveredShopDef;
        const origs = d.origins.map((o) => byOrigin[o]?.displayName || o).join(", ");
        const cls = byClass[d.traitClass]?.displayName || d.traitClass;
        const roleMeta = getRoleMeta(byRole, d.role);
        const src = manifest.mobs?.[d.id];
        return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-head", children: [
            src ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "img",
              {
                className: "pixel-art inspector-portrait",
                style: { borderColor: costColors[d.cost] },
                src,
                alt: ""
              }
            ) : null,
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { style: { color: costColors[d.cost] }, children: d.displayName }),
                " (",
                d.cost,
                "g)"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "muted", children: [
                origs,
                " \xB7 ",
                cls
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-role-row", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "role-badge", style: { borderColor: roleMeta.color, color: roleMeta.color }, children: [
                  roleMeta.shortLabel,
                  " \xB7 ",
                  roleMeta.dmgLabel
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "muted", children: roleMeta.passive })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            "HP: ",
            d.hp,
            " \xB7 AD: ",
            d.ad,
            " \xB7 AS: ",
            d.as,
            " \xB7 NL: ",
            d.startMana,
            "/",
            d.maxMana,
            " \xB7 T\u1EA7m: ",
            d.range
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            "Chi\xEAu: ",
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { style: { color: "#38bdf8" }, children: d.skillName })
          ] }),
          d.skillDesc ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "inspector-skill-desc", children: d.skillDesc }) : null
        ] });
      }
      if (inspectedAug) {
        const aug = byAugment[inspectedAug.id];
        if (aug) {
          return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SparkIcon, { size: 16 }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { style: { color: "var(--gold-bright)" }, children: aug.name }),
                  " ",
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: `aug-tier-tag ${aug.tier}`, children: AUG_TIER_LABELS[aug.tier] || aug.tier })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "muted", children: [
                  "L\xF5i c\u1EE7a ",
                  inspectedAug.ownerName
                ] })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: { fontSize: "12px", lineHeight: 1.45 }, children: aug.description })
          ] });
        }
      }
      const viewAugs = state?.viewArena?.chosenAugments || state?.self?.chosenAugments || [];
      const viewOwnerName = state?.viewArena?.name || state?.self?.name;
      if (state?.phase && state.phase !== "LOBBY" && viewOwnerName) {
        return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-aug-overview", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-aug-title", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SparkIcon, { size: 13 }),
            " L\xF5i \u0111\xE3 ch\u1ECDn \u2014 ",
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: viewOwnerName }),
            " (",
            viewAugs.length,
            "/3)"
          ] }),
          viewAugs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "muted", children: "Ch\u01B0a ch\u1ECDn L\xF5i n\xE0o. R\xEA chu\u1ED9t v\xE0o t\u01B0\u1EDBng, kho \u0111\u1ED3, shop, t\u1ED9c/h\u1EC7 \u0111\u1EC3 xem chi ti\u1EBFt." }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "inspector-aug-list", children: viewAugs.map((aid, idx) => {
            const aug = byAugment[aid];
            if (!aug) return null;
            return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: `inspector-aug-item ${aug.tier}`, children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "inspector-aug-item-head", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: aug.name }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: `aug-tier-tag ${aug.tier}`, children: AUG_TIER_LABELS[aug.tier] || aug.tier })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "inspector-aug-desc", children: aug.description })
            ] }, `${aid}_${idx}`);
          }) })
        ] });
      }
      return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "muted", children: "R\xEA chu\u1ED9t ho\u1EB7c ch\u1EA1m v\xE0o t\u01B0\u1EDBng, kho \u0111\u1ED3, shop, t\u1ED9c/h\u1EC7 \u0111\u1EC3 xem chi ti\u1EBFt & m\xF4 t\u1EA3 k\u1EF9 n\u0103ng." });
    }
    const topDamage = combat ? [...combat.homeUnits].sort((a, b) => b.damageDealt - a.damageDealt).slice(0, 6) : [];
    const maxDmg = Math.max(1, topDamage[0]?.damageDealt || 1);
    const self = state?.self;
    const interest = self ? Math.min(self.maxInterest ?? 5, Math.floor(self.gold / 10)) : 0;
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("aside", { className: "panel panel-right", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "panel-header", children: "B\u1EA2NG X\u1EBEP H\u1EA0NG (Click \u0111\u1EC3 Do th\xE1m)" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { id: "standingsList", className: "standings-list", children: standings.map((s) => {
        const isViewing = state?.viewArena?.seatIndex === s.seatIndex && !s.isSelf;
        const augIds = s.chosenAugments || [];
        return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: `standing-row${s.isSelf ? " self" : ""}${isViewing ? " scouting" : ""}${s.eliminated ? " dead" : ""}`,
            onClick: () => onScout(s.seatIndex),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "standing-main", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
                  s.name,
                  " (Lv.",
                  s.level,
                  ")",
                  (s.winStreak || 0) >= 2 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "standing-streak is-win", title: `Chu\u1ED7i th\u1EAFng ${s.winStreak}`, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(FlameIcon, { size: 11 }),
                    " ",
                    s.winStreak
                  ] }) : (s.lossStreak || 0) >= 2 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "standing-streak is-loss", title: `Chu\u1ED7i thua ${s.lossStreak}`, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(DropIcon, { size: 11 }),
                    " ",
                    s.lossStreak
                  ] }) : null,
                  s.scoutingMe ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "scouting-me-tag", title: "Ng\u01B0\u1EDDi n\xE0y \u0111ang xem s\xE2n c\u1EE7a b\u1EA1n", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(EyeIcon, { size: 11 }),
                    " \u0111ang soi b\u1EA1n"
                  ] }) : s.scouterCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "scouting-other-tag", title: "S\u1ED1 ng\u01B0\u1EDDi \u0111ang xem s\xE2n n\xE0y", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(EyeIcon, { size: 11 }),
                    " ",
                    s.scouterCount
                  ] }) : null
                ] }),
                augIds.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "standing-augs", children: augIds.map((aid, idx) => {
                  const aug = byAugment[aid];
                  const tier = aug?.tier || "SILVER";
                  const label = aug?.name || aid;
                  return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                    "span",
                    {
                      className: `standing-aug-chip ${tier}`,
                      title: aug ? `${aug.name} (${AUG_TIER_LABELS[tier] || tier}): ${aug.description}` : aid,
                      onMouseEnter: () => setInspectedAug({ id: aid, ownerName: s.name }),
                      onMouseLeave: () => setInspectedAug(null),
                      onClick: (e) => {
                        e.stopPropagation();
                        onScout(s.seatIndex);
                        setInspectedAug({ id: aid, ownerName: s.name });
                      },
                      children: label
                    },
                    `${aid}_${idx}`
                  );
                }) }) : null
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "standing-hp", title: s.eliminated && s.eliminationHp != null ? `B\u1ECB lo\u1EA1i \u1EDF V\xF2ng ${s.eliminationRound || "?"} v\u1EDBi ${s.eliminationHp} HP (tr\u01B0\u1EDBc \u0111\xF3 ${s.eliminationPreviousHp ?? "?"} HP)` : void 0, children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(HeartIcon, { size: 12 }),
                " ",
                s.eliminated && s.eliminationHp != null ? `${s.eliminationHp} (V${s.eliminationRound || "?"})` : s.hp
              ] })
            ]
          },
          s.seatIndex
        );
      }) }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "panel-header", children: "TH\xD4NG TIN & SOI CHI TI\u1EBET" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { id: "inspectorBox", className: "inspector-box", children: renderInspectorBody() }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "panel-header", children: "S\xC1T TH\u01AF\u01A0NG GIAO TRANH" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { id: "damageMeter", className: "damage-meter", children: !combat ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "muted", children: "Ch\u01B0a v\xE0o giao tranh" }) : topDamage.map((u) => {
        const src = manifest.mobs?.[u.champId];
        return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "dmg-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "dmg-label", children: [
              src ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("img", { className: "pixel-art dmg-icon", src, alt: "" }) : null,
              u.name,
              " ",
              "\u2605".repeat(u.star || 1)
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: u.damageDealt })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "dmg-bar-bg", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "dmg-bar-fill", style: { width: `${u.damageDealt / maxDmg * 100}%` } }) })
        ] }, u.id);
      }) })
    ] });
  }

  // src/components/Modals.jsx
  var import_react8 = __toESM(require_react(), 1);
  var import_jsx_runtime8 = __toESM(require_jsx_runtime(), 1);
  function formatAnvilStats(it) {
    if (!it) return [];
    const parts = [];
    if (it.hp) parts.push(`+${it.hp} HP`);
    if (it.ad) parts.push(`+${it.ad}% AD`);
    if (it.ap) parts.push(`+${it.ap}% AP`);
    if (it.as) parts.push(`+${it.as}% AS`);
    if (it.armor) parts.push(`+${it.armor} Gi\xE1p`);
    if (it.mr) parts.push(`+${it.mr} KP`);
    if (it.crit) parts.push(`+${it.crit}% CM`);
    if (it.mana) parts.push(`+${it.mana} NL`);
    return parts;
  }
  function Modals({
    state,
    byItem,
    itemsList,
    manifest,
    lobbyForceOpen,
    anvilHidden,
    onHideAnvil,
    onCloseLobby,
    onSaveName,
    onStartMatch,
    onChooseAugment,
    onRerollAugment,
    onPickAnvil,
    onSendChat
  }) {
    const lobbyRef = (0, import_react8.useRef)(null);
    const augmentRef = (0, import_react8.useRef)(null);
    const anvilRef = (0, import_react8.useRef)(null);
    const [nameDraft, setNameDraft] = (0, import_react8.useState)("");
    const shouldShowLobby = Boolean(!state || state.phase === "LOBBY" || lobbyForceOpen);
    const pendingAugments = state?.self && !state.self.eliminated ? state.self.pendingAugments || [] : [];
    const shouldShowAugments = pendingAugments.length > 0;
    const pendingAnvils = state?.self && !state.self.eliminated ? state.self.pendingAnvils || [] : [];
    const activeAnvil = pendingAnvils[0] || null;
    const shouldShowAnvil = Boolean(!shouldShowLobby && !shouldShowAugments && activeAnvil && !anvilHidden);
    (0, import_react8.useEffect)(() => {
      const dlg = lobbyRef.current;
      if (!dlg) return;
      if (shouldShowLobby) {
        if (!dlg.open) dlg.showModal();
      } else if (dlg.open && state?.self) {
        dlg.close();
      }
    }, [shouldShowLobby, state?.self]);
    (0, import_react8.useEffect)(() => {
      const dlg = augmentRef.current;
      if (!dlg) return;
      if (shouldShowAugments) {
        if (!dlg.open) dlg.showModal();
      } else if (dlg.open) {
        dlg.close();
      }
    }, [shouldShowAugments]);
    (0, import_react8.useEffect)(() => {
      const dlg = anvilRef.current;
      if (!dlg) return;
      if (shouldShowAnvil) {
        if (!dlg.open) dlg.showModal();
      } else if (dlg.open) {
        dlg.close();
      }
    }, [shouldShowAnvil]);
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
        "dialog",
        {
          ref: lobbyRef,
          id: "lobbyDialog",
          className: "modal",
          "aria-labelledby": "lobbyHeading",
          onCancel: (e) => {
            if (state?.phase === "LOBBY") e.preventDefault();
            else onCloseLobby();
          },
          children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "modal-card", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("h1", { id: "lobbyHeading", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(SwordsIcon, { size: 17 }),
              " Teamfight Craftic \u2014 \u0110\u1EA5u Tr\u01B0\u1EDDng Hextech"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "muted", children: "K\u1EBFt n\u1ED1i nhi\u1EC1u ng\u01B0\u1EDDi qua LAN / Radmin / Tunnel. Bot AI s\u1EBD t\u1EF1 \u0111\u1ED9ng \u0111i\u1EC1n \u0111\u1EE7 8 nh\xE0." }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "form-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("label", { htmlFor: "playerNameInput", children: "T\xEAn ng\u01B0\u1EDDi ch\u01A1i:" }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "input-group", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                  "input",
                  {
                    id: "playerNameInput",
                    type: "text",
                    maxLength: 18,
                    placeholder: "Nh\u1EADp t\xEAn c\u1EE7a b\u1EA1n...",
                    value: nameDraft,
                    onChange: (e) => setNameDraft(e.target.value)
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                  "button",
                  {
                    id: "btnSaveName",
                    className: "btn btn-secondary",
                    type: "button",
                    onClick: () => {
                      const v = nameDraft.trim();
                      if (v) onSaveName(v);
                    },
                    children: "\u0110\u1EB7t t\xEAn"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "lobby-players-box", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "subhead", children: [
                "Ng\u01B0\u1EDDi ch\u01A1i trong ph\xF2ng (",
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { id: "lobbyCount", children: state?.lobbyPlayers?.length || 0 }),
                "/8):"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("ul", { id: "lobbyPlayersList", children: (state?.lobbyPlayers || []).map((lp, idx) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("li", { children: [
                lp.name,
                lp.isSelf ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("strong", { style: { color: "var(--teal)" }, children: " (B\u1EA1n)" }) : null
              ] }, `${lp.name}_${idx}`)) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(ChatPanel, { messages: state?.chatMessages || [], onSendChat, idPrefix: "lobby", alwaysOpen: true }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "modal-actions", children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { id: "btnStartMatch", className: "btn btn-primary", type: "button", autoFocus: true, onClick: onStartMatch, children: "B\u1EAFt \u0110\u1EA7u Tr\u1EADn 8 Nh\xE0" }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                "button",
                {
                  id: "btnCloseLobby",
                  className: "btn btn-secondary",
                  type: "button",
                  onClick: () => {
                    if (lobbyRef.current?.open) lobbyRef.current.close();
                    onCloseLobby();
                  },
                  children: "\u0110\xF3ng"
                }
              )
            ] })
          ] })
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("dialog", { ref: augmentRef, id: "augmentDialog", className: "modal", "aria-labelledby": "augmentHeading", onCancel: (e) => e.preventDefault(), children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "modal-card modal-wide", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("h1", { id: "augmentHeading", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(SparkIcon, { size: 17 }),
          " Ch\u1ECDn L\xF5i C\xF4ng Ngh\u1EC7"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "muted", children: "M\u1ED7i \xF4 c\xF3 1 l\u01B0\u1EE3t \u0110\u1ED5i L\xF5i mi\u1EC5n ph\xED." }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { id: "augmentGrid", className: "augment-grid", children: pendingAugments.map((aug, idx) => {
          const usedReroll = state?.self?.augmentRerollsUsed?.[idx];
          return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: `aug-card ${aug.tier}`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "muted", children: aug.tier }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("h3", { style: { margin: "4px 0", color: "var(--gold-bright)" }, children: aug.name }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: { fontSize: 12, lineHeight: 1.45 }, children: aug.description })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { display: "flex", gap: 6 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
                "button",
                {
                  className: "btn btn-primary",
                  type: "button",
                  style: { flex: 1 },
                  onClick: () => onChooseAugment(idx),
                  children: "Ch\u1ECDn"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
                "button",
                {
                  className: "btn btn-secondary",
                  type: "button",
                  disabled: Boolean(usedReroll),
                  onClick: () => onRerollAugment(idx),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(RefreshIcon, { size: 12 }),
                    " \u0110\u1ED5i"
                  ]
                }
              )
            ] })
          ] }, `${aug.id}_${idx}`);
        }) })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("dialog", { ref: anvilRef, id: "anvilDialog", className: "modal", "aria-labelledby": "anvilHeading", onCancel: () => onHideAnvil(), children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "modal-card modal-wide", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("h1", { id: "anvilHeading", style: { margin: 0 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(AnvilIcon, { size: 17 }),
            " ",
            activeAnvil?.title || "\u0110e R\xE8n Trang B\u1ECB"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("button", { type: "button", className: "btn btn-secondary", onClick: onHideAnvil, children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(EyeIcon, { size: 13 }),
            " Xem s\xE2n tr\u01B0\u1EDBc"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("p", { className: "muted", style: { margin: "4px 0 10px" }, children: [
          "Ch\u1ECDn 1 trong 4 trang b\u1ECB d\u01B0\u1EDBi \u0111\xE2y \u0111\u1EC3 r\xE8n v\xE0o Kho \u0110\u1ED3 (c\xF2n ",
          pendingAnvils.length,
          " \u0110e)."
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { id: "anvilGrid", className: "anvil-grid", children: (activeAnvil?.choices || []).map((itemId, cIdx) => {
          const it = byItem?.[itemId];
          const meta = manifest?.items?.[itemId];
          const stats = formatAnvilStats(it);
          const benchSet = new Set(state?.self?.itemBench || []);
          const craftableNow = it?.category === "COMPONENT" ? (itemsList || []).filter(
            (cand) => Array.isArray(cand.recipe) && cand.recipe.includes(itemId) && benchSet.has(cand.recipe[0] === itemId ? cand.recipe[1] : cand.recipe[0])
          ) : [];
          return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "anvil-card", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "anvil-card-head", children: [
                meta?.src ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("img", { className: "pixel-art anvil-icon", src: meta.src, alt: "" }) : null,
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("strong", { style: { color: "var(--gold-bright)" }, children: it?.displayName || itemId }),
                  stats.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "anvil-stats", children: stats.join(" \xB7 ") }) : null
                ] })
              ] }),
              it?.passive ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "anvil-passive", children: it.passive }) : null,
              craftableNow.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "anvil-craft-hint", children: [
                "Gh\xE9p ngay: ",
                craftableNow.slice(0, 3).map((x) => x.displayName).join(", ")
              ] }) : null
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
              "button",
              {
                className: "btn btn-primary",
                type: "button",
                onClick: () => onPickAnvil(0, cIdx),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(AnvilIcon, { size: 13 }),
                  " R\xE8n Ch\u1ECDn"
                ]
              }
            )
          ] }, `${itemId}_${cIdx}`);
        }) })
      ] }) })
    ] });
  }

  // src/App.jsx
  var import_jsx_runtime9 = __toESM(require_jsx_runtime(), 1);
  function isPointInsideRect2(clientX, clientY, rect) {
    return rect.width > 0 && rect.height > 0 && clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
  }
  function App() {
    const [gameData, setGameData] = (0, import_react9.useState)(null);
    const [manifest, setManifest] = (0, import_react9.useState)({ mobs: {}, mobModels: {}, items: {}, traits: {} });
    const [state, setState] = (0, import_react9.useState)(null);
    const [lobbyForceOpen, setLobbyForceOpen] = (0, import_react9.useState)(false);
    const [selectedLoc, setSelectedLoc] = (0, import_react9.useState)(null);
    const [selectedItemIdx, setSelectedItemIdx] = (0, import_react9.useState)(-1);
    const [hoverUnitTarget, setHoverUnitTarget] = (0, import_react9.useState)(null);
    const [pinnedUnitTarget, setPinnedUnitTarget] = (0, import_react9.useState)(null);
    const [hoveredShopDef, setHoveredShopDef] = (0, import_react9.useState)(null);
    const [hoveredItemId, setHoveredItemId] = (0, import_react9.useState)(null);
    const [hoveredTrait, setHoveredTrait] = (0, import_react9.useState)(null);
    const [mobileTab, setMobileTab] = (0, import_react9.useState)("arena");
    const [toastMsg, setToastMsg] = (0, import_react9.useState)("");
    const [srText, setSrText] = (0, import_react9.useState)("");
    const [overSellZone, setOverSellZone] = (0, import_react9.useState)(false);
    const [dragGhost, setDragGhost] = (0, import_react9.useState)(null);
    const [draggingItemIdx, setDraggingItemIdx] = (0, import_react9.useState)(-1);
    const [dropTargetItemIdx, setDropTargetItemIdx] = (0, import_react9.useState)(-1);
    const [previewCombineItemId, setPreviewCombineItemId] = (0, import_react9.useState)(null);
    const [isItemDragging, setIsItemDragging] = (0, import_react9.useState)(false);
    const [removerMode, setRemoverMode] = (0, import_react9.useState)(false);
    const [anvilHidden, setAnvilHidden] = (0, import_react9.useState)(false);
    const lastAnvilIdRef = (0, import_react9.useRef)("");
    const wsRef = (0, import_react9.useRef)(null);
    const canvasRef = (0, import_react9.useRef)(null);
    const sellBtnRef = (0, import_react9.useRef)(null);
    const shopGridRef = (0, import_react9.useRef)(null);
    const itemDragRef = (0, import_react9.useRef)(null);
    const shopDragRef = (0, import_react9.useRef)(null);
    const suppressNextShopClickRef = (0, import_react9.useRef)(false);
    const toastTimerRef = (0, import_react9.useRef)(null);
    const unlockSeenRef = (0, import_react9.useRef)(0);
    const renderer = (0, import_react9.useMemo)(() => createBoardRenderer(), []);
    const { byChamp, byOrigin, byClass, byItem, byAugment, combineMap } = (0, import_react9.useMemo)(() => {
      const c = {};
      const o = {};
      const cl = {};
      const it = {};
      const aug = {};
      const cm = {};
      if (gameData) {
        for (const x of gameData.champions) c[x.id] = x;
        for (const x of gameData.origins) o[x.key] = x;
        for (const x of gameData.classes) cl[x.key] = x;
        for (const x of gameData.augments || []) aug[x.id] = x;
        for (const x of gameData.items) {
          it[x.id] = x;
          if (Array.isArray(x.recipe) && x.recipe.length === 2) {
            const [a, b] = x.recipe;
            cm[`${a}|${b}`] = x;
            cm[`${b}|${a}`] = x;
          }
        }
      }
      return { byChamp: c, byOrigin: o, byClass: cl, byItem: it, byAugment: aug, combineMap: cm };
    }, [gameData]);
    const combineMapRef = (0, import_react9.useRef)(combineMap);
    combineMapRef.current = combineMap;
    const manifestRef = (0, import_react9.useRef)(manifest);
    manifestRef.current = manifest;
    const stateRef = (0, import_react9.useRef)(state);
    stateRef.current = state;
    const byItemRef = (0, import_react9.useRef)(byItem);
    byItemRef.current = byItem;
    const byChampRef = (0, import_react9.useRef)(byChamp);
    byChampRef.current = byChamp;
    const selectedItemIdxRef = (0, import_react9.useRef)(selectedItemIdx);
    selectedItemIdxRef.current = selectedItemIdx;
    const selectedLocRef = (0, import_react9.useRef)(selectedLoc);
    selectedLocRef.current = selectedLoc;
    const showToast = (0, import_react9.useCallback)((msg) => {
      setToastMsg(msg);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setToastMsg(""), 2600);
    }, []);
    (0, import_react9.useEffect)(() => {
      const ids = state?.self?.unlockNotifications || [];
      if (ids.length < unlockSeenRef.current) unlockSeenRef.current = 0;
      const fresh = ids.slice(unlockSeenRef.current);
      unlockSeenRef.current = ids.length;
      if (fresh.length === 0) return;
      const names = fresh.map((id) => byChamp[id]?.displayName || id);
      const shown = names.slice(0, 2).join(" v\xE0 ");
      showToast(`M\u1EDE KH\xD3A MOB: ${shown}${names.length > 2 ? ` (+${names.length - 2} mob)` : ""} \u2014 s\u1EBD xu\u1EA5t hi\u1EC7n \u1EDF l\u1EA7n roll shop k\u1EBF ti\u1EBFp.`);
    }, [state?.self?.unlockNotifications, byChamp, showToast]);
    const announceSr = (0, import_react9.useCallback)((text) => {
      setSrText("");
      setTimeout(() => setSrText(text), 30);
    }, []);
    const send = (0, import_react9.useCallback)((obj) => {
      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(obj));
      }
    }, []);
    (0, import_react9.useEffect)(() => {
      let cancelled = false;
      async function load() {
        const [dataRes, manRes] = await Promise.all([
          fetch("/api/data"),
          fetch("/assets/manifest.json").catch(() => null)
        ]);
        const gd = await dataRes.json();
        if (cancelled) return;
        setGameData(gd);
        if (manRes && manRes.ok) {
          const man = await manRes.json();
          if (!cancelled) {
            setManifest(man);
            renderer.preloadManifest(man);
          }
        }
      }
      load();
      return () => {
        cancelled = true;
      };
    }, [renderer]);
    (0, import_react9.useEffect)(() => {
      let reconnectTimer = null;
      let disposed = false;
      let prevPhase = null;
      function connect() {
        if (disposed) return;
        const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
        const ws = new WebSocket(`${proto}//${window.location.host}`);
        wsRef.current = ws;
        ws.onmessage = (ev) => {
          const msg = JSON.parse(ev.data);
          if (msg.type === "toast") {
            showToast(msg.message);
            return;
          }
          if (msg.type === "state") {
            if (prevPhase !== "COMBAT" && msg.phase === "COMBAT") {
              renderer.clearCombatAnims();
            }
            prevPhase = msg.phase;
            if (msg.combat?.events?.length) {
              renderer.handleCombatEvents(msg.combat.events, performance.now());
            }
            setState(msg);
            const nextAnvilId = msg.self?.pendingAnvils?.[0]?.id || "";
            if (nextAnvilId !== lastAnvilIdRef.current) {
              lastAnvilIdRef.current = nextAnvilId;
              if (nextAnvilId) setAnvilHidden(false);
            }
            if (msg.phase === "LOBBY") {
              setHoverUnitTarget(null);
              setPinnedUnitTarget(null);
              setHoveredTrait(null);
              setHoveredItemId(null);
              setHoveredShopDef(null);
              setRemoverMode(false);
            }
            if (msg.phase !== "LOBBY" && msg.self) {
              setLobbyForceOpen(false);
            }
          }
        };
        ws.onclose = () => {
          if (disposed) return;
          showToast("M\u1EA5t k\u1EBFt n\u1ED1i server \u2014 \u0111ang th\u1EED k\u1EBFt n\u1ED1i l\u1EA1i...");
          reconnectTimer = setTimeout(connect, 1500);
        };
      }
      connect();
      return () => {
        disposed = true;
        if (reconnectTimer) clearTimeout(reconnectTimer);
        if (wsRef.current) wsRef.current.close();
      };
    }, [renderer, showToast]);
    const sellSelectedUnit = (0, import_react9.useCallback)(() => {
      const loc = selectedLocRef.current;
      if (!loc) {
        showToast("K\xE9o t\u01B0\u1EDBng v\xE0o n\xFAt B\xE1n / Shop, ho\u1EB7c ch\u1ECDn t\u01B0\u1EDBng r\u1ED3i b\u1EA5m [E].");
        return;
      }
      send({ type: "sell_unit", loc });
      setSelectedLoc(null);
    }, [send, showToast]);
    (0, import_react9.useEffect)(() => {
      const onKeyDown = (e) => {
        const tag = e.target?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        if (e.key === "e" || e.key === "E") sellSelectedUnit();
        else if (e.key === "d" || e.key === "D") send({ type: "reroll" });
        else if (e.key === "f" || e.key === "F") send({ type: "buy_xp" });
      };
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }, [send, sellSelectedUnit]);
    function clearHoverExcept(kind) {
      if (kind !== "unit") {
        setHoverUnitTarget(null);
        setPinnedUnitTarget(null);
      }
      if (kind !== "shop") setHoveredShopDef(null);
      if (kind !== "item") setHoveredItemId(null);
      if (kind !== "trait") setHoveredTrait(null);
    }
    const handleInspectUnit = (0, import_react9.useCallback)((unit, opts = {}) => {
      const toTarget = (u) => {
        if (!u) return null;
        const idStr = String(u.id || "");
        const carouselIndex = typeof u.carouselIndex === "number" ? u.carouselIndex : idStr.startsWith("carousel_") ? Number(idStr.slice(9)) : null;
        return { id: u.id, uid: u.uid, carouselIndex, fallback: u };
      };
      if (opts.fromHover) {
        setHoverUnitTarget(toTarget(unit));
        return;
      }
      setHoverUnitTarget(null);
      if (!unit) {
        setPinnedUnitTarget(null);
        return;
      }
      setPinnedUnitTarget(toTarget(unit));
      setHoveredShopDef(null);
      setHoveredItemId(null);
      setHoveredTrait(null);
    }, []);
    const handleInspectShopDef = (0, import_react9.useCallback)((def, leaveId) => {
      if (def) {
        setHoveredShopDef(def);
      } else {
        setHoveredShopDef((prev) => prev && prev.id === leaveId ? null : prev);
      }
    }, []);
    const handleHoverItem = (0, import_react9.useCallback)((id, leaveId) => {
      if (id) {
        setHoveredItemId(id);
      } else {
        setHoveredItemId((prev) => prev === leaveId ? null : prev);
      }
    }, []);
    const handleHoverTrait = (0, import_react9.useCallback)((entry, leaveKey) => {
      if (entry) {
        setHoveredTrait(entry);
      } else {
        setHoveredTrait((prev) => prev && prev.key === leaveKey ? null : prev);
      }
    }, []);
    const findOwnedUnitAtClient = (0, import_react9.useCallback)(
      (clientX, clientY) => {
        const cv = canvasRef.current;
        const st = stateRef.current;
        if (!cv || !st) return null;
        if (st.phase === "COMBAT" && st.combat) {
          const { cx, cy } = getCanvasCoords(cv, clientX, clientY);
          return renderer.findCombatUnitAt(st, cx, cy, true);
        }
        if (st.self && st.self.scoutSeat === st.self.seatIndex) {
          const hit = hitTestBoardOrBench(cv, clientX, clientY);
          if (!hit) return null;
          if (hit.area === "board" && hit.row >= 0 && hit.row < 4) {
            return st.self.board?.[hit.row]?.[hit.col] || st.viewArena?.board?.[hit.row]?.[hit.col] || null;
          }
          if (hit.area === "bench" && hit.slot >= 0 && hit.slot < 9) {
            return st.self.bench?.[hit.slot] || null;
          }
        }
        return null;
      },
      [renderer]
    );
    (0, import_react9.useEffect)(() => {
      function cleanupItemDrag() {
        setDragGhost(null);
        setDraggingItemIdx(-1);
        setDropTargetItemIdx(-1);
        setPreviewCombineItemId(null);
        setIsItemDragging(false);
      }
      function finishItemDrag(e, isCancel) {
        const drag = itemDragRef.current;
        if (!drag || e && e.pointerId !== drag.pointerId) return;
        itemDragRef.current = null;
        cleanupItemDrag();
        if (isCancel) return;
        if (!drag.active) {
          clearHoverExcept("item");
          setHoveredItemId(drag.itemId);
          const prevSel = selectedItemIdxRef.current;
          if (prevSel === -1) {
            setSelectedItemIdx(drag.idx);
          } else if (prevSel === drag.idx) {
            setSelectedItemIdx(-1);
          } else {
            send({ type: "combine_items", idx1: prevSel, idx2: drag.idx });
            setSelectedItemIdx(-1);
          }
          return;
        }
        const itemName = byItemRef.current[drag.itemId]?.displayName || "trang b\u1ECB";
        if (drag.targetIdx >= 0 && drag.targetIdx !== drag.idx) {
          send({ type: "combine_items", idx1: drag.idx, idx2: drag.targetIdx });
          setSelectedItemIdx(-1);
          announceSr(`\u0110\xE3 gh\xE9p ${itemName}`);
        } else if (drag.targetUnit) {
          send({
            type: "equip_item",
            itemIdx: drag.idx,
            unitId: drag.targetUnit.uid || drag.targetUnit.id
          });
          setSelectedItemIdx(-1);
          announceSr(`\u0110\xE3 l\u1EAFp ${itemName}`);
        }
      }
      function finishShopDrag(e, isCancel) {
        const drag = shopDragRef.current;
        if (!drag || e && e.pointerId !== drag.pointerId) return;
        shopDragRef.current = null;
        setDragGhost(null);
        if (isCancel || !drag.active || !e) return;
        const cv = canvasRef.current;
        if (cv && isPointInsideRect2(e.clientX, e.clientY, cv.getBoundingClientRect())) {
          suppressNextShopClickRef.current = true;
          setTimeout(() => {
            suppressNextShopClickRef.current = false;
          }, 80);
          send({ type: "buy_shop", slot: drag.slot });
          announceSr(`\u0110\xE3 mua ${byChampRef.current[drag.champId]?.displayName || "t\u01B0\u1EDBng"}`);
        }
      }
      function onPointerMove(e) {
        const idrag = itemDragRef.current;
        if (idrag && e.pointerId === idrag.pointerId) {
          if (!idrag.active && Math.hypot(e.clientX - idrag.startX, e.clientY - idrag.startY) > 6) {
            idrag.active = true;
            setDraggingItemIdx(idrag.idx);
            setIsItemDragging(true);
            clearHoverExcept("item");
            setHoveredItemId(idrag.itemId);
          }
          if (idrag.active) {
            const itName = byItemRef.current[idrag.itemId]?.displayName || idrag.itemId;
            const under = document.elementFromPoint(e.clientX, e.clientY);
            const overSlot = under ? under.closest(".item-slot[data-item-idx]") : null;
            if (overSlot && Number(overSlot.dataset.itemIdx) !== idrag.idx) {
              const tIdx = Number(overSlot.dataset.itemIdx);
              const otherId = overSlot.dataset.itemId;
              const isReforgePair = (idrag.itemId === "reforger" || otherId === "reforger") && byItemRef.current[idrag.itemId === "reforger" ? otherId : idrag.itemId]?.category !== "CONSUMABLE";
              const match = combineMapRef.current[`${idrag.itemId}|${otherId}`] || null;
              idrag.targetIdx = tIdx;
              idrag.targetUnit = null;
              setDropTargetItemIdx(tIdx);
              setPreviewCombineItemId(match ? match.id : null);
              setDragGhost({
                imgSrc: match && manifestRef.current.items?.[match.id]?.src || idrag.imgSrc,
                label: isReforgePair ? "R\xE8n \u0111\u1ED5i c\xF9ng b\u1EADc" : match ? `Gh\xE9p ${match.displayName}` : `${itName} (Kh\xF4ng gh\xE9p \u0111\u01B0\u1EE3c)`,
                x: e.clientX,
                y: e.clientY
              });
            } else {
              idrag.targetIdx = -1;
              setDropTargetItemIdx(-1);
              const cv = canvasRef.current;
              if (cv && isPointInsideRect2(e.clientX, e.clientY, cv.getBoundingClientRect())) {
                const targetU = findOwnedUnitAtClient(e.clientX, e.clientY);
                idrag.targetUnit = targetU;
                let unitMatch = null;
                if (targetU && Array.isArray(targetU.itemIds)) {
                  for (const eqId of targetU.itemIds) {
                    const m = combineMapRef.current[`${idrag.itemId}|${eqId}`];
                    if (m) {
                      unitMatch = m;
                      break;
                    }
                  }
                }
                if (unitMatch) {
                  setPreviewCombineItemId(unitMatch.id);
                  setDragGhost({
                    imgSrc: manifestRef.current.items?.[unitMatch.id]?.src || idrag.imgSrc,
                    label: `\u2192 Gh\xE9p ${unitMatch.displayName}`,
                    x: e.clientX,
                    y: e.clientY
                  });
                } else if (idrag.itemId === "alpha_mark" && targetU) {
                  const tDef = byChampRef.current?.[targetU.champId];
                  const isWild = (tDef?.origins || []).includes("WILDLIFE") || (targetU.itemIds || []).some((id) => byItemRef.current?.[id]?.emblemOrigin === "WILDLIFE");
                  setPreviewCombineItemId(null);
                  setDragGhost({
                    imgSrc: idrag.imgSrc,
                    label: isWild ? `\u2605 Phong \u0110\u1EA7u \u0110\xE0n \u2192 ${tDef?.displayName || targetU.champId}` : "Ch\u1EC9 d\xF9ng cho \u0110\u1ED9ng V\u1EADt Hoang D\xE3",
                    x: e.clientX,
                    y: e.clientY
                  });
                } else {
                  setPreviewCombineItemId(null);
                  setDragGhost({ imgSrc: idrag.imgSrc, label: itName, x: e.clientX, y: e.clientY });
                }
              } else {
                idrag.targetUnit = null;
                setPreviewCombineItemId(null);
                setDragGhost({ imgSrc: idrag.imgSrc, label: itName, x: e.clientX, y: e.clientY });
              }
            }
          }
          return;
        }
        const sdrag = shopDragRef.current;
        if (sdrag && e.pointerId === sdrag.pointerId) {
          const dy = e.clientY - sdrag.startY;
          const dist = Math.hypot(e.clientX - sdrag.startX, dy);
          if (!sdrag.active && dy < -24 && dist > 26) {
            sdrag.active = true;
          }
          if (sdrag.active) {
            const cname = byChampRef.current[sdrag.champId]?.displayName || sdrag.champId;
            setDragGhost({ imgSrc: sdrag.imgSrc, label: cname, x: e.clientX, y: e.clientY });
          }
        }
      }
      function onPointerUp(e) {
        if (itemDragRef.current && e.pointerId === itemDragRef.current.pointerId) {
          finishItemDrag(e, false);
        }
        if (shopDragRef.current && e.pointerId === shopDragRef.current.pointerId) {
          finishShopDrag(e, false);
        }
      }
      function onPointerCancel(e) {
        if (itemDragRef.current && e.pointerId === itemDragRef.current.pointerId) {
          finishItemDrag(e, true);
        }
        if (shopDragRef.current && e.pointerId === shopDragRef.current.pointerId) {
          finishShopDrag(e, true);
        }
      }
      function onKey(e) {
        if (e.key !== "Escape") return;
        if (itemDragRef.current) finishItemDrag({ pointerId: itemDragRef.current.pointerId }, true);
        if (shopDragRef.current) finishShopDrag({ pointerId: shopDragRef.current.pointerId }, true);
      }
      document.addEventListener("pointermove", onPointerMove);
      document.addEventListener("pointerup", onPointerUp);
      document.addEventListener("pointercancel", onPointerCancel);
      document.addEventListener("keydown", onKey);
      return () => {
        document.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerup", onPointerUp);
        document.removeEventListener("pointercancel", onPointerCancel);
        document.removeEventListener("keydown", onKey);
      };
    }, [announceSr, findOwnedUnitAtClient, send]);
    function handleItemPointerDown(e, idx, itemId, imgSrc) {
      if (e.button !== 0 || itemDragRef.current || shopDragRef.current) return;
      itemDragRef.current = {
        pointerId: e.pointerId,
        idx,
        itemId,
        imgSrc,
        startX: e.clientX,
        startY: e.clientY,
        active: false,
        targetIdx: -1,
        targetUnit: null
      };
    }
    function handleShopPointerDown(e, slot, champId, imgSrc) {
      if (e.button !== 0 || itemDragRef.current || shopDragRef.current) return;
      if (e.target.closest(".shop-info-btn")) return;
      shopDragRef.current = {
        pointerId: e.pointerId,
        slot,
        champId,
        imgSrc,
        startX: e.clientX,
        startY: e.clientY,
        active: false
      };
    }
    function handleItemKeyActivate(idx, itemId) {
      clearHoverExcept("item");
      setHoveredItemId(itemId);
      if (selectedItemIdx === -1) setSelectedItemIdx(idx);
      else if (selectedItemIdx === idx) setSelectedItemIdx(-1);
      else {
        send({ type: "combine_items", idx1: selectedItemIdx, idx2: idx });
        setSelectedItemIdx(-1);
      }
    }
    const hoveredUnit = (0, import_react9.useMemo)(() => {
      const target = hoverUnitTarget || pinnedUnitTarget;
      if (!target) return null;
      const isPinned = !hoverUnitTarget && Boolean(pinnedUnitTarget);
      const targetKey = target.uid || target.id;
      if (state?.phase === "CAROUSEL" && state.carousel && typeof target.carouselIndex === "number") {
        const entry = (state.carousel.entries || []).find((e) => e.index === target.carouselIndex);
        if (entry) {
          return {
            id: `carousel_${entry.index}`,
            carouselIndex: entry.index,
            champId: entry.champId,
            star: 1,
            itemIds: entry.itemId ? [entry.itemId] : [],
            claimedBySeat: entry.claimedBySeat,
            claimedByName: entry.claimedByName,
            isCarousel: true,
            isPinned
          };
        }
      }
      if (state?.phase === "COMBAT" && state.combat && targetKey) {
        const combatUnits = [...state.combat.homeUnits || [], ...state.combat.awayUnits || []];
        const cu = combatUnits.find((u) => u.id === targetKey);
        if (cu) return { ...cu, isCombat: true, isPinned };
      }
      if (state && targetKey) {
        const pools = [];
        if (state.self?.board) for (const row of state.self.board) pools.push(...row);
        if (state.self?.bench) pools.push(...state.self.bench);
        if (state.viewArena?.board) for (const row of state.viewArena.board) pools.push(...row);
        const bu = pools.find((u) => u && (u.uid === targetKey || u.id === targetKey));
        if (bu) return { ...bu, isPinned };
      }
      return target.fallback ? { ...target.fallback, isPinned } : null;
    }, [hoverUnitTarget, pinnedUnitTarget, state]);
    const liveHoveredTrait = (0, import_react9.useMemo)(() => {
      if (!hoveredTrait) return null;
      const traits = state?.viewArena?.traits || state?.self?.traits;
      if (!traits) return hoveredTrait;
      const count = hoveredTrait.isOrigin ? traits.originCounts?.[hoveredTrait.key] ?? 0 : traits.classCounts?.[hoveredTrait.key] ?? 0;
      const tier = hoveredTrait.isOrigin ? traits.originTiers?.[hoveredTrait.key] ?? 0 : traits.classTiers?.[hoveredTrait.key] ?? 0;
      return { ...hoveredTrait, count, tier };
    }, [hoveredTrait, state]);
    const mobileSummary = (0, import_react9.useMemo)(() => {
      if (hoveredUnit) {
        const def = byChamp[hoveredUnit.champId];
        const name = def ? def.displayName : hoveredUnit.champId;
        const maxHp = Math.round(hoveredUnit.maxHp || def?.hp || 0);
        const hp = Math.round(hoveredUnit.hp ?? maxHp);
        const dmgTag = hoveredUnit.isCombat ? ` \xB7 DMG ${hoveredUnit.damageDealt || 0}` : "";
        return `${name} (${hoveredUnit.star || 1}\u2605) \xB7 HP ${hp}/${maxHp}${dmgTag}`;
      }
      if (hoveredShopDef) {
        return `${hoveredShopDef.displayName} (${hoveredShopDef.cost}g) \xB7 ${hoveredShopDef.skillName || ""}`;
      }
      if (hoveredItemId) {
        const it = byItem[hoveredItemId];
        return `${it ? it.displayName : hoveredItemId}${it?.passive ? `: ${it.passive}` : ""}`;
      }
      if (liveHoveredTrait) {
        return `${liveHoveredTrait.def?.displayName || liveHoveredTrait.key} (${liveHoveredTrait.count})`;
      }
      return "";
    }, [hoveredUnit, hoveredShopDef, hoveredItemId, liveHoveredTrait, byChamp, byItem]);
    const handleUseRemover = (0, import_react9.useCallback)(
      (unitId) => {
        send({ type: "use_remover", unitId });
        setRemoverMode(false);
      },
      [send]
    );
    const handleRemoverToolClick = (0, import_react9.useCallback)(() => {
      const self = stateRef.current?.self;
      if (!self) return;
      const totalRemovers = (self.removers ?? 0) + (self.itemBench || []).filter((id) => id === "magnetic_remover").length;
      if (totalRemovers <= 0) {
        showToast("\u0110\xE3 h\u1EBFt K\xECm Th\xE1o \u0110\u1ED3! (+1 m\u1ED7i Stage m\u1EDBi)");
        setRemoverMode(false);
        return;
      }
      if (pinnedUnitTarget?.uid && stateRef.current?.phase === "PLANNING") {
        const owned = [];
        for (const row of self.board || []) for (const u of row) if (u) owned.push(u);
        for (const u of self.bench || []) if (u) owned.push(u);
        const match = owned.find((u) => u.uid === pinnedUnitTarget.uid);
        if (match && (match.itemIds || []).length > 0 && !removerMode) {
          send({ type: "use_remover", unitId: match.uid });
          return;
        }
      }
      setRemoverMode((prev) => {
        const next = !prev;
        if (next) showToast("Ch\u1ECDn / ch\u1EA1m v\xE0o t\u01B0\u1EDBng \u0111ang mang trang b\u1ECB \u0111\u1EC3 th\xE1o v\u1EC1 Kho \u0110\u1ED3!");
        return next;
      });
    }, [pinnedUnitTarget, removerMode, send, showToast]);
    const scouting = Boolean(state?.phase !== "LOBBY" && state?.self && state.self.scoutSeat !== state.self.seatIndex);
    return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "app-shell", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
        TopBar,
        {
          state,
          onOpenLobby: () => setLobbyForceOpen(true),
          onSkip: () => send({ type: "skip_planning" }),
          onHome: () => send({ type: "scout", seatIndex: state?.self?.seatIndex }),
          onLeave: () => send({ type: "leave_match" })
        }
      ),
      scouting && state?.viewArena ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { id: "scoutBanner", className: "scout-banner", children: [
        "\u0110ang xem s\xE2n c\u1EE7a ",
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("strong", { id: "scoutName", children: state.viewArena.name }),
        " \u2014",
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          "button",
          {
            id: "btnBannerHome",
            className: "btn-mini",
            type: "button",
            onClick: () => send({ type: "scout", seatIndex: state.self.seatIndex }),
            children: "V\u1EC1 s\xE2n nh\xE0"
          }
        )
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("nav", { id: "mobileTabs", className: "mobile-tabs", "aria-label": "Khu v\u1EF1c hi\u1EC3n th\u1ECB", children: [
        { id: "arena", label: "S\xE2n \u0111\u1EA5u", Icon: SwordsIcon },
        { id: "traits", label: "T\u1ED9c & H\u1EC7", Icon: HexIcon },
        { id: "info", label: "BXH & Soi", Icon: EyeIcon },
        { id: "chat", label: `Chat${(state?.chatMessages?.length || 0) > 0 ? ` (${state.chatMessages.length})` : ""}`, Icon: ChatIcon }
      ].map((t) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
        "button",
        {
          type: "button",
          className: `mobile-tab${mobileTab === t.id ? " active" : ""}`,
          "aria-pressed": mobileTab === t.id,
          onClick: () => setMobileTab(t.id),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(t.Icon, { size: 13 }),
            t.label
          ]
        },
        t.id
      )) }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("main", { id: "mainLayout", className: "layout", "data-mobile-tab": mobileTab, children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          TraitsPanel,
          {
            state,
            byOrigin,
            byClass,
            manifest,
            onHoverTrait: handleHoverTrait,
            onPinTrait: (e) => send({ type: "pin_trait", [e.isOrigin ? "originKey" : "classKey"]: e.key }),
            onUnpin: () => send({ type: "pin_trait" }),
            onSendChat: (text) => send({ type: "chat", text })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("section", { className: `arena-center${state?.phase === "CAROUSEL" ? " is-carousel" : ""}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
            BoardCanvas,
            {
              canvasRef,
              renderer,
              state,
              byChamp,
              byItem,
              manifest,
              selectedLoc,
              setSelectedLoc,
              selectedItemIdx,
              setSelectedItemIdx,
              itemDragRef,
              isItemDragging,
              sellZoneRefs: [sellBtnRef, shopGridRef],
              onOverSellChange: setOverSellZone,
              onInspectUnit: handleInspectUnit,
              removerMode,
              onUseRemover: handleUseRemover,
              send,
              showToast,
              announceSr
            }
          ),
          mobileSummary ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { id: "mobileInspectorStrip", className: "mobile-inspector-strip", "aria-live": "polite", children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "mobile-inspector-main", children: mobileSummary }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "mobile-inspector-actions", children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "btn btn-secondary", onClick: () => setMobileTab("info"), children: "Chi ti\u1EBFt \u2192" }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                "button",
                {
                  type: "button",
                  className: "btn btn-secondary",
                  "aria-label": "\u0110\xF3ng xem nhanh",
                  onClick: () => clearHoverExcept("none"),
                  children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(CloseIcon, { size: 12 })
                }
              )
            ] })
          ] }) : null,
          state?.phase === "CAROUSEL" && state.carousel ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { id: "carouselStrip", className: "carousel-strip", children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "carousel-strip-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("strong", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(WheelIcon, { size: 14 }),
                " V\xF2ng \u0110i Ch\u1EE3 #",
                state.carousel.number,
                " (",
                state.carousel.label,
                ")"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                "span",
                {
                  className: `carousel-status-pill${state.carousel.myClaimed ? " claimed" : state.carousel.myUnlocked ? " unlocked" : " locked"}`,
                  children: state.carousel.myClaimed ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(CheckIcon, { size: 12 }),
                    " \u0110\xE3 ch\u1ECDn xong"
                  ] }) : state.carousel.myUnlocked ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(WheelIcon, { size: 12 }),
                    " \u0110\xC3 M\u1EDE KH\xD3A \u2014 B\u1EA5m t\u01B0\u1EDBng \u0111\u1EC3 nh\u1EADn"
                  ] }) : /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(LockIcon, { locked: true, size: 12 }),
                    " M\u1EDF kh\xF3a sau ",
                    (state.carousel.myWaitSec ?? 0).toFixed(1),
                    "s"
                  ] })
                }
              )
            ] }),
            Array.isArray(state.carousel.queue) && state.carousel.queue.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "carousel-queue-bar", children: state.carousel.queue.map((q) => {
              const unlocked = (state.carousel.elapsedSec ?? 0) >= q.releaseSec;
              const isMe = q.seatIndex === state.self?.seatIndex;
              const waitLeft = Math.max(0, q.releaseSec - (state.carousel.elapsedSec ?? 0));
              return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
                "span",
                {
                  className: `cq-item${q.claimed ? " claimed" : unlocked ? " active" : ""}${isMe ? " me" : ""}`,
                  children: [
                    q.claimed ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(CheckIcon, { size: 10 }) : unlocked ? "M\u1EDF" : `\u0110${q.wave + 1} (${waitLeft.toFixed(0)}s)`,
                    " ",
                    q.name
                  ]
                },
                q.seatIndex
              );
            }) }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "carousel-chips", children: (state.carousel.entries || []).map((entry) => {
              const def = byChamp[entry.champId];
              const itemDef = byItem[entry.itemId];
              const mobSrc = manifest.mobs?.[entry.champId] || "";
              const itemSrc = manifest.items?.[entry.itemId]?.src || "";
              const claimed = entry.claimedBySeat !== null && entry.claimedBySeat !== void 0 && entry.claimedBySeat >= 0;
              const previewUnit = {
                id: `carousel_${entry.index}`,
                carouselIndex: entry.index,
                champId: entry.champId,
                star: 1,
                itemIds: entry.itemId ? [entry.itemId] : []
              };
              return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
                "div",
                {
                  role: "button",
                  tabIndex: 0,
                  "data-cost": def?.cost ?? 1,
                  className: `carousel-chip${claimed ? " is-claimed" : ""}`,
                  "data-carousel-index": entry.index,
                  onMouseEnter: () => handleInspectUnit(previewUnit, { fromHover: true }),
                  onClick: () => {
                    handleInspectUnit(previewUnit);
                    if (claimed) {
                      showToast(`${entry.claimedByName || "Ng\u01B0\u1EDDi ch\u01A1i kh\xE1c"} \u0111\xE3 l\u1EA5y t\u01B0\u1EDBng n\xE0y r\u1ED3i.`);
                      return;
                    }
                    if (state.carousel.myClaimed) {
                      showToast("B\u1EA1n \u0111\xE3 ch\u1ECDn t\u01B0\u1EDBng \u1EDF v\xF2ng \u0111i ch\u1EE3 n\xE0y r\u1ED3i.");
                      return;
                    }
                    if (!state.carousel.myUnlocked) {
                      showToast(`Ch\u01B0a t\u1EDBi l\u01B0\u1EE3t m\u1EDF kh\xF3a \u2014 ch\u1EDD ${(state.carousel.myWaitSec ?? 0).toFixed(1)}s!`);
                      return;
                    }
                    send({ type: "pick_carousel", index: entry.index });
                  },
                  onKeyDown: (ev) => {
                    if (ev.key === "Enter" || ev.key === " ") {
                      ev.preventDefault();
                      ev.currentTarget.click();
                    }
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
                      "button",
                      {
                        type: "button",
                        className: "carousel-info-btn",
                        "aria-label": `Soi ${def?.displayName || entry.champId}`,
                        onClick: (ev) => {
                          ev.stopPropagation();
                          handleInspectUnit(previewUnit);
                        },
                        children: "?"
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "carousel-chip-icons", children: [
                      mobSrc ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("img", { className: "pixel-art carousel-mob", src: mobSrc, alt: def?.displayName || entry.champId }) : null,
                      itemSrc ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("img", { className: "pixel-art carousel-item", src: itemSrc, alt: itemDef?.displayName || entry.itemId }) : null
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "carousel-chip-text", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "carousel-chip-name", children: [
                        def?.displayName || entry.champId,
                        " ",
                        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "gold-tag", children: [
                          def?.cost ?? 1,
                          "g"
                        ] })
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "carousel-chip-sub", children: claimed ? `\u2714 ${entry.claimedByName || "\u0110\xE3 l\u1EA5y"}` : itemDef?.displayName || entry.itemId })
                    ] })
                  ]
                },
                entry.index
              );
            }) })
          ] }) : null,
          state?.phase !== "CAROUSEL" ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
            ControlsStrip,
            {
              state,
              byChamp,
              byOrigin,
              byClass,
              byItem,
              byRole: gameData?.roles || {},
              manifest,
              selectedItemIdx,
              draggingItemIdx,
              dropTargetItemIdx,
              overSellZone,
              sellBtnRef,
              shopGridRef,
              onBuyXp: () => send({ type: "buy_xp" }),
              onReroll: () => send({ type: "reroll" }),
              onToggleLock: () => send({ type: "toggle_lock" }),
              onSellSelected: sellSelectedUnit,
              onBuyShop: (slot) => send({ type: "buy_shop", slot }),
              onInspectShopDef: handleInspectShopDef,
              onHoverItem: handleHoverItem,
              onItemPointerDown: handleItemPointerDown,
              onItemKeyActivate: handleItemKeyActivate,
              onShopPointerDown: handleShopPointerDown,
              suppressNextShopClickRef,
              removerMode,
              onRemoverToolClick: handleRemoverToolClick,
              onOpenAnvil: () => setAnvilHidden(false)
            }
          ) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          RightPanel,
          {
            state,
            byChamp,
            byOrigin,
            byClass,
            byItem,
            byAugment,
            byRole: gameData?.roles || {},
            itemsList: gameData?.items || [],
            manifest,
            costColors: COST_COLORS,
            hoveredTrait: liveHoveredTrait,
            hoveredItemId: previewCombineItemId || hoveredItemId || (!hoveredUnit && !hoveredShopDef && !liveHoveredTrait && selectedItemIdx >= 0 ? state?.self?.itemBench?.[selectedItemIdx] || null : null),
            hoveredUnit,
            hoveredShopDef,
            onClearInspect: () => clearHoverExcept("none"),
            onUseRemover: handleUseRemover,
            onScout: (seatIndex) => send({ type: "scout", seatIndex })
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
        Modals,
        {
          state,
          byItem,
          itemsList: gameData?.items || [],
          manifest,
          lobbyForceOpen,
          anvilHidden,
          onHideAnvil: () => setAnvilHidden(true),
          onCloseLobby: () => setLobbyForceOpen(false),
          onSaveName: (name) => send({ type: "set_name", name }),
          onStartMatch: () => send({ type: "start_match" }),
          onChooseAugment: (idx) => send({ type: "choose_augment", idx }),
          onRerollAugment: (idx) => send({ type: "reroll_augment", idx }),
          onPickAnvil: (anvilIdx, choiceIdx) => send({ type: "pick_anvil", anvilIdx, choiceIdx }),
          onSendChat: (text) => send({ type: "chat", text })
        }
      ),
      dragGhost ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
        "div",
        {
          id: "dragGhost",
          className: "drag-ghost",
          "aria-hidden": "true",
          style: { left: `${dragGhost.x}px`, top: `${dragGhost.y}px` },
          children: [
            dragGhost.imgSrc ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("img", { src: dragGhost.imgSrc, alt: "" }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: dragGhost.label })
          ]
        }
      ) : /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { id: "dragGhost", className: "drag-ghost hidden", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { id: "srAnnounce", className: "visually-hidden", "aria-live": "polite", children: srText }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { id: "toast", className: `toast${toastMsg ? "" : " hidden"}`, children: toastMsg })
    ] });
  }

  // src/main.jsx
  var import_jsx_runtime10 = __toESM(require_jsx_runtime(), 1);
  var rootEl = document.getElementById("root");
  (0, import_client.createRoot)(rootEl).render(/* @__PURE__ */ (0, import_jsx_runtime10.jsx)(App, {}));
})();
/*! Bundled license information:

react/cjs/react.production.js:
  (**
   * @license React
   * react.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

scheduler/cjs/scheduler.production.js:
  (**
   * @license React
   * scheduler.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react-dom/cjs/react-dom.production.js:
  (**
   * @license React
   * react-dom.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react-dom/cjs/react-dom-client.production.js:
  (**
   * @license React
   * react-dom-client.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react-jsx-runtime.production.js:
  (**
   * @license React
   * react-jsx-runtime.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/
