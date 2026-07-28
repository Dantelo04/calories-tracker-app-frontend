import ExpoModulesCore

public class VariableBlurModule: Module {
    public func definition() -> ModuleDefinition {
        Name("VariableBlur")

        View(VariableBlurExpoView.self) {
            Prop("maxBlurRadius") { (view: VariableBlurExpoView, radius: Double) in
                view.setMaxBlurRadius(CGFloat(radius))
            }
            Prop("direction") { (view: VariableBlurExpoView, direction: String) in
                view.setDirection(direction)
            }
            Prop("startOffset") { (view: VariableBlurExpoView, offset: Double) in
                view.setStartOffset(CGFloat(offset))
            }
        }
    }
}
