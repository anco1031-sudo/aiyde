import { SettingsLayout } from "~/components/Layouts/SettingsOptionLayout"
import OptionLayout from "~/components/Layouts/Layout"
import { ClipperSettings } from "@/components/Option/Settings/clipper"

const OptionClipper = () => {
  return (
    <OptionLayout>
      <SettingsLayout>
        <ClipperSettings />
      </SettingsLayout>
    </OptionLayout>
  )
}

export default OptionClipper
