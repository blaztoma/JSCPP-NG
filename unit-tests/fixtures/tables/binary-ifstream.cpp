#include <iostream>
#include <fstream>
#include <string>
using namespace std;

int main(){ifstream f("data.csv",ios::binary);string s;getline(f,s);cout<<s;return 0;}
