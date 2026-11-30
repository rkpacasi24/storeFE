import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'

const UnauthorizedPage = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const handleGoBack = () => {
    navigate('/login')
  }

  return (
    <section className="bg-white dark:bg-gray-900 min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="mb-4 text-7xl tracking-tight font-extrabold lg:text-9xl text-blue-600 dark:text-blue-400">403</h1>
        <p className="mb-4 text-3xl tracking-tight font-bold text-gray-900 md:text-4xl dark:text-white">
          {t('forbiddenPage.title')}
        </p>
        <p className="mb-4 text-lg font-light text-gray-500 dark:text-gray-400">
          {t('forbiddenPage.message')}
        </p>
        <button
          onClick={handleGoBack}
          className="inline-flex text-white bg-blue-600 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:focus:ring-blue-900 my-4"
        >
          {t('goBackButton')}
        </button>
      </div>
    </section>
  )
}

export default UnauthorizedPage
