@ECHO OFF
if not exist "penv13" (
	py -3.13 -m venv penv13
) 

.\penv13\Scripts\activate